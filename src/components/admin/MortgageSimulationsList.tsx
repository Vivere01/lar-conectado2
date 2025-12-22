import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink } from "lucide-react";

interface Simulation {
    id: string;
    created_at: string;
    property_id: string | null;
    property_value: number;
    financed_value: number;
    monthly_installment: number;
    lead_name: string | null;
    lead_whatsapp: string | null;
    lead_income: number | null;
    properties: {
        title: string;
    } | null;
}

export function MortgageSimulationsList() {
    const [simulations, setSimulations] = useState<Simulation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSimulations();
    }, []);

    async function fetchSimulations() {
        try {
            const { data, error } = await supabase
                .from('mortgage_simulations')
                .select(`
          *,
          properties (
            title
          )
        `)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setSimulations(data as unknown as Simulation[]);
        } catch (error) {
            console.error('Error fetching simulations:', error);
        } finally {
            setLoading(false);
        }
    }

    const fmtMoney = (val: number) =>
        new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Histórico de Simulações (Leads)</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Data</TableHead>
                                <TableHead>Lead</TableHead>
                                <TableHead>WhatsApp</TableHead>
                                <TableHead>Imóvel</TableHead>
                                <TableHead>Valor Imóvel</TableHead>
                                <TableHead>Financiado</TableHead>
                                <TableHead>Parcela Est.</TableHead>
                                <TableHead className="text-right">Renda Decl.</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {simulations.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                        Nenhuma simulação registrada.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                simulations.map((sim) => (
                                    <TableRow key={sim.id}>
                                        <TableCell className="whitespace-nowrap">
                                            {format(new Date(sim.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                                        </TableCell>
                                        <TableCell className="font-medium">{sim.lead_name || "N/A"}</TableCell>
                                        <TableCell>
                                            {sim.lead_whatsapp ? (
                                                <Button variant="link" size="sm" className="p-0 h-auto" asChild>
                                                    <a
                                                        href={`https://wa.me/55${sim.lead_whatsapp.replace(/\D/g, '')}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        {sim.lead_whatsapp} <ExternalLink className="ml-1 w-3 h-3" />
                                                    </a>
                                                </Button>
                                            ) : "-"}
                                        </TableCell>
                                        <TableCell className="max-w-[200px] truncate" title={sim.properties?.title || "Imóvel removido/genérico"}>
                                            {sim.properties?.title || "N/A"}
                                        </TableCell>
                                        <TableCell>{fmtMoney(sim.property_value)}</TableCell>
                                        <TableCell>{fmtMoney(sim.financed_value)}</TableCell>
                                        <TableCell className="font-bold text-primary">
                                            {fmtMoney(sim.monthly_installment)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {sim.lead_income ? fmtMoney(sim.lead_income) : "-"}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
