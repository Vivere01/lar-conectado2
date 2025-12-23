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

export const PropertyMortgageSettingsForm = ({ propertyId, propertyTitle }: PropertyMortgageSettingsFormProps) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState<PropertyMortgageSettings>({
        property_id: propertyId,
        interest_rate_annual: null,
        min_down_payment_percent: null,
        max_term_years: null,
        custom_notice: null,
        use_custom_settings: false,
    });

    useEffect(() => {
        fetchSettings();
    }, [propertyId]);

    const fetchSettings = async () => {
        try {
            setLoading(true);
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
            console.error('Error fetching property mortgage settings:', error);
            toast({
                title: 'Erro',
                description: 'Não foi possível carregar as configurações.',
                variant: 'destructive',
            });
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

            // Refresh settings
            await fetchSettings();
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
            <Card>
                <CardContent className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Configurações de Financiamento</CardTitle>
                <CardDescription>
                    Configure condições específicas de financiamento para: <strong>{propertyTitle}</strong>
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                            <Label htmlFor="use_custom_settings">Usar Configurações Personalizadas</Label>
                            <div className="text-sm text-muted-foreground">
                                Ative para definir condições específicas para este imóvel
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

                    {settings.use_custom_settings && (
                        <>
                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="space-y-2">
                                    <Label htmlFor="interest_rate">Taxa de Juros Anual (%)</Label>
                                    <Input
                                        id="interest_rate"
                                        type="number"
                                        step="0.1"
                                        placeholder="Ex: 9.9"
                                        value={settings.interest_rate_annual ?? ''}
                                        onChange={(e) =>
                                            setSettings({
                                                ...settings,
                                                interest_rate_annual: e.target.value ? parseFloat(e.target.value) : null,
                                            })
                                        }
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Deixe vazio para usar valor padrão
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="min_down_payment">Entrada Mínima (%)</Label>
                                    <Input
                                        id="min_down_payment"
                                        type="number"
                                        step="0.1"
                                        placeholder="Ex: 20"
                                        value={settings.min_down_payment_percent ?? ''}
                                        onChange={(e) =>
                                            setSettings({
                                                ...settings,
                                                min_down_payment_percent: e.target.value ? parseFloat(e.target.value) : null,
                                            })
                                        }
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Deixe vazio para usar valor padrão
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="max_term">Prazo Máximo (Anos)</Label>
                                    <Input
                                        id="max_term"
                                        type="number"
                                        placeholder="Ex: 35"
                                        value={settings.max_term_years ?? ''}
                                        onChange={(e) =>
                                            setSettings({
                                                ...settings,
                                                max_term_years: e.target.value ? parseInt(e.target.value) : null,
                                            })
                                        }
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Deixe vazio para usar valor padrão
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="custom_notice">Aviso Legal Personalizado</Label>
                                <Textarea
                                    id="custom_notice"
                                    placeholder="Ex: Condições especiais de financiamento disponíveis para este imóvel..."
                                    rows={4}
                                    value={settings.custom_notice ?? ''}
                                    onChange={(e) =>
                                        setSettings({ ...settings, custom_notice: e.target.value || null })
                                    }
                                />
                                <p className="text-xs text-muted-foreground">
                                    Deixe vazio para usar aviso padrão
                                </p>
                            </div>
                        </>
                    )}

                    <div className="flex justify-end gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => fetchSettings()}
                            disabled={saving}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={saving}>
                            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Salvar Configurações
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
};
