import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMortgageSimulation } from "@/hooks/useMortgageSimulation";
import { Loader2, Calculator, ArrowRight } from "lucide-react";
import { LoadingSimulationDialog } from "@/components/LoadingSimulationDialog";

interface MortgageSimulationProps {
    propertyValue: number;
    propertyId?: string;
}

export function MortgageSimulation({ propertyValue, propertyId }: MortgageSimulationProps) {
    const {
        settings,
        loading,
        downPayment,
        setDownPayment,
        termYears,
        setTermYears,
        interestRate,
        calculate,
        saveSimulation,
        propertyValue: statePropertyValue,
        setPropertyValue,
    } = useMortgageSimulation(propertyValue, propertyId);

    const [leadName, setLeadName] = useState("");
    const [leadWhatsapp, setLeadWhatsapp] = useState("");
    const [leadIncome, setLeadIncome] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [showLoadingDialog, setShowLoadingDialog] = useState(loading);

    // Control loading dialog duration (max 2.5 seconds)
    useEffect(() => {
        if (loading) {
            setShowLoadingDialog(true);
            const timer = setTimeout(() => {
                setShowLoadingDialog(false);
            }, 2500); // Max 2.5 seconds
            return () => clearTimeout(timer);
        } else {
            // Small delay to show the dialog even for very fast loads
            const timer = setTimeout(() => {
                setShowLoadingDialog(false);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [loading]);

    const result = calculate();

    const fmt = (val: number) =>
        new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        const success = await saveSimulation(
            { name: leadName, whatsapp: leadWhatsapp, income: leadIncome },
            result,
            propertyId
        );
        setIsSubmitting(false);
        if (success) {
            setDialogOpen(false);
            setLeadName("");
            setLeadWhatsapp("");
            setLeadIncome("");
        }
    };

    // Show loading dialog instead of basic loading card
    if (showLoadingDialog) {
        return (
            <>
                <LoadingSimulationDialog isOpen={showLoadingDialog} />
                <Card id="simulacao" className="w-full bg-card shadow-card border-border overflow-hidden scroll-mt-24 opacity-50">
                    <CardHeader className="bg-muted/50 pb-4">
                        <div className="flex items-center gap-2">
                            <Calculator className="h-5 w-5 text-primary" />
                            <CardTitle className="text-xl font-serif">Simulação de Financiamento</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="h-[400px] flex items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    </CardContent>
                </Card>
            </>
        );
    }

    return (
        <Card id="simulacao" className="w-full bg-card shadow-card border-border overflow-hidden scroll-mt-24">
            <CardHeader className="bg-muted/50 pb-4">
                <div className="flex items-center gap-2">
                    <Calculator className="h-5 w-5 text-primary" />
                    <CardTitle className="text-xl font-serif">Simulação de Financiamento</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">

                {/* Input Section */}
                <div className="space-y-4">

                    {/* Property Value via Input */}
                    <div className="space-y-2">
                        <Label>Valor do Imóvel</Label>
                        <Input
                            type="number"
                            value={statePropertyValue}
                            onChange={(e) => setPropertyValue(Number(e.target.value))}
                            className="font-medium"
                        />
                    </div>

                    {/* Down Payment */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <Label>Valor da Entrada</Label>
                            <span className="text-sm text-muted-foreground font-medium">
                                {statePropertyValue > 0 ? ((downPayment / statePropertyValue) * 100).toFixed(0) : 0}%
                            </span>
                        </div>
                        <div className="flex gap-4 items-center">
                            <Input
                                type="text"
                                value={fmt(downPayment)}
                                disabled
                                className="w-full bg-muted font-medium"
                            />
                        </div>
                        <Slider
                            value={[statePropertyValue > 0 ? (downPayment / statePropertyValue) * 100 : 0]}
                            min={settings?.min_down_payment_percent || 10}
                            max={90}
                            step={1}
                            onValueChange={(val) => {
                                const percent = val[0];
                                setDownPayment(Math.round(statePropertyValue * (percent / 100)));
                            }}
                            className="py-2"
                        />
                    </div>

                    {/* Term & Rate */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Prazo (Anos)</Label>
                            <Select
                                value={termYears.toString()}
                                onValueChange={(v) => setTermYears(Number(v))}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[10, 15, 20, 25, 30, 35].map(year => (
                                        (settings?.max_term_years && year <= settings.max_term_years) || !settings?.max_term_years ? (
                                            <SelectItem key={year} value={year.toString()}>
                                                {year} anos
                                            </SelectItem>
                                        ) : null
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Juros Anual</Label>
                            <div className="relative">
                                <Input
                                    value={`${interestRate}%`}
                                    disabled
                                    className="bg-muted"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Results Section */}
                <div className="bg-primary/5 rounded-xl p-6 space-y-4 border border-primary/10">
                    <div className="space-y-1">
                        <span className="text-sm text-muted-foreground">Primeira Parcela Estimada</span>
                        <div className="text-3xl font-bold text-primary">
                            {fmt(result.monthlyInstallment)}
                        </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-primary/10">
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Valor Financiado</span>
                            <span className="font-medium text-foreground">{fmt(result.financedValue)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Prazo</span>
                            <span className="font-medium text-foreground">{result.numberOfInstallments} meses</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Total Pago (Estimado)</span>
                            <span className="font-medium text-foreground">{fmt(result.totalPaid)}</span>
                        </div>
                    </div>
                </div>

                {/* Disclaimer */}
                <p className="text-xs text-muted-foreground text-center px-4">
                    {settings?.legal_notice || "Simulação apenas para fins informativos. Sujeito a análise de crédito."}
                </p>

                {/* CTA */}
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="w-full text-lg h-12" size="lg">
                            Solicitar Proposta <ArrowRight className="ml-2 w-5 h-5" />
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Falar com um Corretor</DialogTitle>
                            <DialogDescription>
                                Preencha seus dados para receber uma análise detalhada deste financiamento.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="leadName">Nome Completo</Label>
                                <Input
                                    id="leadName"
                                    required
                                    value={leadName}
                                    onChange={e => setLeadName(e.target.value)}
                                    placeholder="Seu nome"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="leadWhatsapp">WhatsApp</Label>
                                <Input
                                    id="leadWhatsapp"
                                    required
                                    type="tel"
                                    value={leadWhatsapp}
                                    onChange={e => setLeadWhatsapp(e.target.value)}
                                    placeholder="(11) 99999-9999"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="leadIncome">Renda Mensal (Opcional)</Label>
                                <Input
                                    id="leadIncome"
                                    type="number"
                                    value={leadIncome}
                                    onChange={e => setLeadIncome(e.target.value)}
                                    placeholder="Ex: 5000"
                                />
                            </div>

                            <Button type="submit" className="w-full" disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                Enviar Solicitação
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>

            </CardContent>
        </Card>
    );
}
