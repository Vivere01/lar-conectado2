import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Save } from "lucide-react";

export function MortgageSettingsForm() {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState({
        id: "",
        default_interest_rate_annual: 9.9,
        min_down_payment_percent: 20,
        max_term_years: 35,
        legal_notice: "",
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    async function fetchSettings() {
        try {
            const { data, error } = await supabase
                .from('mortgage_settings')
                .select('*')
                .single();

            if (error) throw error;
            if (data) {
                setSettings({
                    id: data.id,
                    default_interest_rate_annual: data.default_interest_rate_annual,
                    min_down_payment_percent: data.min_down_payment_percent,
                    max_term_years: data.max_term_years,
                    legal_notice: data.legal_notice || "",
                });
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
            toast({ title: 'Erro ao carregar configurações', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        try {
            const { error } = await supabase
                .from('mortgage_settings')
                .update({
                    default_interest_rate_annual: settings.default_interest_rate_annual,
                    min_down_payment_percent: settings.min_down_payment_percent,
                    max_term_years: settings.max_term_years,
                    legal_notice: settings.legal_notice,
                })
                .eq('id', settings.id);

            if (error) throw error;
            toast({ title: 'Configurações salvas com sucesso' });
        } catch (error) {
            console.error('Error updating settings:', error);
            toast({ title: 'Erro ao salvar', variant: 'destructive' });
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <Loader2 className="animate-spin" />;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Configurações do Simulador</CardTitle>
                <CardDescription>Defina as taxas e limites padrão para a simulação de financiamento.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSave} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="interestRate">Taxa de Juros Anual (%)</Label>
                            <Input
                                id="interestRate"
                                type="number"
                                step="0.01"
                                value={settings.default_interest_rate_annual}
                                onChange={(e) => setSettings({ ...settings, default_interest_rate_annual: parseFloat(e.target.value) })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="minDownPayment">Entrada Mínima (%)</Label>
                            <Input
                                id="minDownPayment"
                                type="number"
                                step="1"
                                min="0"
                                max="100"
                                value={settings.min_down_payment_percent}
                                onChange={(e) => setSettings({ ...settings, min_down_payment_percent: parseFloat(e.target.value) })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="maxTerm">Prazo Máximo (Anos)</Label>
                            <Input
                                id="maxTerm"
                                type="number"
                                step="1"
                                value={settings.max_term_years}
                                onChange={(e) => setSettings({ ...settings, max_term_years: parseInt(e.target.value) })}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="legalNotice">Aviso Legal</Label>
                        <Input
                            id="legalNotice"
                            value={settings.legal_notice}
                            onChange={(e) => setSettings({ ...settings, legal_notice: e.target.value })}
                        />
                    </div>

                    <Button type="submit" disabled={saving}>
                        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <Save className="mr-2 h-4 w-4" />
                        Salvar Alterações
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
