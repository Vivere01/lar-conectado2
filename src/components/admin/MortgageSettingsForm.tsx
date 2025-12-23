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
                .maybeSingle();

            if (error) {
                // If the table doesn't exist, we'll see a 404 or similar error
                // We'll let the user see the form but they might fail to save if they don't run the SQL
                console.error('Error fetching mortgage settings. Table might be missing:', error);
                return;
            }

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
            // Don't show toast error here to avoid annoying user if table is just not created yet
        } finally {
            setLoading(false);
        }
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        try {
            let error;
            if (settings.id) {
                const { error: updateError } = await supabase
                    .from('mortgage_settings')
                    .update({
                        default_interest_rate_annual: settings.default_interest_rate_annual,
                        min_down_payment_percent: settings.min_down_payment_percent,
                        max_term_years: settings.max_term_years,
                        legal_notice: settings.legal_notice,
                    })
                    .eq('id', settings.id);
                error = updateError;
            } else {
                const { data, error: insertError } = await supabase
                    .from('mortgage_settings')
                    .insert([{
                        default_interest_rate_annual: settings.default_interest_rate_annual,
                        min_down_payment_percent: settings.min_down_payment_percent,
                        max_term_years: settings.max_term_years,
                        legal_notice: settings.legal_notice,
                    }])
                    .select()
                    .single();
                error = insertError;
                if (data) setSettings(prev => ({ ...prev, id: data.id }));
            }

            if (error) throw error;
            toast({ title: 'Configurações salvas com sucesso' });
        } catch (error: any) {
            console.error('Error saving settings:', error);
            toast({
                title: 'Erro ao salvar',
                description: error.message || 'Verifique se as tabelas de banco de dados foram criadas.',
                variant: 'destructive'
            });
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <Loader2 className="animate-spin" />;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Configurações do Simulador</CardTitle>
                <CardDescription>
                    Defina as taxas e limites padrão para a simulação de financiamento (Configuração em Massa).
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="mb-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-md">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-blue-700">
                                <strong>Configuração Global vs. Individual:</strong> As taxas definidas aqui serão aplicadas a <strong>todos os imóveis</strong> por padrão. Caso queira definir condições exclusivas para um imóvel específico, utilize o ícone de calculadora (<span className="font-bold text-primary italic">Configurar Financiamento</span>) na lista de <strong>Imóveis</strong>.
                            </p>
                        </div>
                    </div>
                </div>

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
        </Card >
    );
}
