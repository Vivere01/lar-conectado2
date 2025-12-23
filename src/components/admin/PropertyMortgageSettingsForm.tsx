import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';

interface PropertyMortgageSettingsFormProps {
    propertyId: string;
    propertyTitle: string;
}

interface PropertyMortgageSettings {
    id?: string;
    property_id: string;
    interest_rate_annual: number | null;
    min_down_payment_percent: number | null;
    max_term_years: number | null;
    custom_notice: string | null;
    use_custom_settings: boolean;
}

interface GlobalSettings {
    interest_rate: number;
    min_down: number;
    max_term: number;
}

export const PropertyMortgageSettingsForm = ({ propertyId, propertyTitle }: PropertyMortgageSettingsFormProps) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [globalDefaults, setGlobalDefaults] = useState<GlobalSettings>({
        interest_rate: 9.9,
        min_down: 20,
        max_term: 35
    });
    const [settings, setSettings] = useState<PropertyMortgageSettings>({
        property_id: propertyId,
        interest_rate_annual: null,
        min_down_payment_percent: null,
        max_term_years: null,
        custom_notice: null,
        use_custom_settings: false,
    });

    useEffect(() => {
        fetchData();
    }, [propertyId]);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Fetch global settings
            const { data: globalData } = await supabase
                .from('mortgage_settings')
                .select('*')
                .maybeSingle();

            if (globalData) {
                setGlobalDefaults({
                    interest_rate: globalData.default_interest_rate_annual,
                    min_down: globalData.min_down_payment_percent,
                    max_term: globalData.max_term_years
                });
            }

            const { data, error } = await supabase
                .from('property_mortgage_settings')
                .select('*')
                .eq('property_id', propertyId)
                .maybeSingle();

            if (error && error.code !== 'PGRST116') {
                throw error;
            }

            if (data) {
                setSettings(data);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const { error } = settings.id
                ? await supabase
                    .from('property_mortgage_settings')
                    .update({
                        interest_rate_annual: settings.interest_rate_annual,
                        min_down_payment_percent: settings.min_down_payment_percent,
                        max_term_years: settings.max_term_years,
                        custom_notice: settings.custom_notice,
                        use_custom_settings: settings.use_custom_settings,
                        updated_at: new Date().toISOString(),
                    })
                    .eq('id', settings.id)
                : await supabase
                    .from('property_mortgage_settings')
                    .insert([settings]);

            if (error) throw error;

            toast({
                title: 'Sucesso!',
                description: 'Configurações de financiamento atualizadas.',
            });

            await fetchData();
        } catch (error) {
            console.error('Error saving property mortgage settings:', error);
            toast({
                title: 'Erro',
                description: 'Não foi possível salvar as configurações.',
                variant: 'destructive',
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6 pt-2">
            <div className="bg-muted/30 p-4 rounded-lg border border-border/50 mb-2">
                <p className="text-sm text-muted-foreground">
                    <strong>Status:</strong> {settings.use_custom_settings ?
                        <span className="text-orange-600 font-medium"> Usando regras exclusivas para este imóvel</span> :
                        <span className="text-green-600 font-medium"> Obedecendo configuração global (massa)</span>
                    }
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex items-center justify-between rounded-lg border p-4 bg-card shadow-sm">
                    <div className="space-y-0.5">
                        <Label htmlFor="use_custom_settings" className="text-base">Personalizar para este imóvel</Label>
                        <div className="text-sm text-muted-foreground">
                            Ignore o padrão global e defina regras específicas aqui.
                        </div>
                    </div>
                    <Switch
                        id="use_custom_settings"
                        checked={settings.use_custom_settings}
                        onCheckedChange={(checked) =>
                            setSettings({ ...settings, use_custom_settings: checked })
                        }
                    />
                </div>

                <div className={`grid gap-4 sm:grid-cols-3 transition-all duration-300 ${!settings.use_custom_settings ? 'opacity-40 grayscale' : 'opacity-100'}`}>
                    <div className="space-y-2">
                        <Label htmlFor="interest_rate">Taxa de Juros (%)</Label>
                        <Input
                            id="interest_rate"
                            type="number"
                            step="0.1"
                            disabled={!settings.use_custom_settings}
                            placeholder={`Global: ${globalDefaults.interest_rate}%`}
                            value={settings.interest_rate_annual ?? ''}
                            onChange={(e) =>
                                setSettings({
                                    ...settings,
                                    interest_rate_annual: e.target.value ? parseFloat(e.target.value) : null,
                                })
                            }
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="min_down_payment">Entrada Mín. (%)</Label>
                        <Input
                            id="min_down_payment"
                            type="number"
                            step="1"
                            disabled={!settings.use_custom_settings}
                            placeholder={`Global: ${globalDefaults.min_down}%`}
                            value={settings.min_down_payment_percent ?? ''}
                            onChange={(e) =>
                                setSettings({
                                    ...settings,
                                    min_down_payment_percent: e.target.value ? parseFloat(e.target.value) : null,
                                })
                            }
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="max_term">Prazo Máx. (Anos)</Label>
                        <Input
                            id="max_term"
                            type="number"
                            disabled={!settings.use_custom_settings}
                            placeholder={`Global: ${globalDefaults.max_term}`}
                            value={settings.max_term_years ?? ''}
                            onChange={(e) =>
                                setSettings({
                                    ...settings,
                                    max_term_years: e.target.value ? parseInt(e.target.value) : null,
                                })
                            }
                        />
                    </div>
                </div>

                <div className={`space-y-2 transition-all duration-300 ${!settings.use_custom_settings ? 'opacity-40 grayscale' : 'opacity-100'}`}>
                    <Label htmlFor="custom_notice">Aviso Legal Exclusivo</Label>
                    <Textarea
                        id="custom_notice"
                        disabled={!settings.use_custom_settings}
                        placeholder="Deixe vazio para usar o aviso global..."
                        rows={3}
                        value={settings.custom_notice ?? ''}
                        onChange={(e) =>
                            setSettings({ ...settings, custom_notice: e.target.value || null })
                        }
                    />
                </div>

                <div className="flex justify-end gap-4 pt-4 border-t">
                    <Button type="submit" disabled={saving} className="w-full sm:w-auto">
                        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {settings.use_custom_settings ? 'Salvar Configuração Exclusiva' : 'Aplicar Regras Globais'}
                    </Button>
                </div>
            </form>
        </div>
    );
};
