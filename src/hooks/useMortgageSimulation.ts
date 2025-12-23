import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface MortgageSettings {
    default_interest_rate_annual: number;
    min_down_payment_percent: number;
    max_term_years: number;
    legal_notice: string;
}

export interface SimulationResult {
    monthlyInstallment: number;
    totalPaid: number;
    totalInterest: number;
    financedValue: number;
    numberOfInstallments: number;
}

export const useMortgageSimulation = (initialPropertyValue: number = 0, propertyId?: string) => {
    const { toast } = useToast();
    const [propertyValue, setPropertyValue] = useState(initialPropertyValue);
    const [settings, setSettings] = useState<MortgageSettings | null>(null);

    // Update local state if prop changes
    useEffect(() => {
        setPropertyValue(initialPropertyValue);
    }, [initialPropertyValue]);

    const [loading, setLoading] = useState(true);

    // State for calculation
    const [downPayment, setDownPayment] = useState(0);
    const [termYears, setTermYears] = useState(30);
    const [interestRate, setInterestRate] = useState(9.9);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                let effectiveSettings: MortgageSettings | null = null;

                // First, try to get property-specific settings if propertyId is provided
                if (propertyId) {
                    const { data: propertySettings, error: propertyError } = await supabase
                        .from('property_mortgage_settings')
                        .select('*')
                        .eq('property_id', propertyId)
                        .single();

                    if (!propertyError && propertySettings && propertySettings.use_custom_settings) {
                        // Get global settings for fallback values
                        const { data: globalSettings } = await supabase
                            .from('mortgage_settings')
                            .select('*')
                            .single();

                        effectiveSettings = {
                            default_interest_rate_annual: propertySettings.interest_rate_annual ?? globalSettings?.default_interest_rate_annual ?? 9.9,
                            min_down_payment_percent: propertySettings.min_down_payment_percent ?? globalSettings?.min_down_payment_percent ?? 20,
                            max_term_years: propertySettings.max_term_years ?? globalSettings?.max_term_years ?? 35,
                            legal_notice: propertySettings.custom_notice || globalSettings?.legal_notice || '',
                        };
                    }
                }

                // If no property-specific settings, use global settings
                if (!effectiveSettings) {
                    const { data, error } = await supabase
                        .from('mortgage_settings')
                        .select('*')
                        .single();

                    if (error) throw error;

                    if (data) {
                        effectiveSettings = {
                            default_interest_rate_annual: data.default_interest_rate_annual,
                            min_down_payment_percent: data.min_down_payment_percent,
                            max_term_years: data.max_term_years,
                            legal_notice: data.legal_notice || '',
                        };
                    }
                }

                if (effectiveSettings) {
                    setSettings(effectiveSettings);
                    setInterestRate(effectiveSettings.default_interest_rate_annual);
                    setTermYears(Math.min(30, effectiveSettings.max_term_years));

                    // Set initial down payment
                    const minDown = propertyValue * (effectiveSettings.min_down_payment_percent / 100);
                    setDownPayment(minDown);
                }
            } catch (error) {
                console.error('Error fetching settings:', error);
                // Fallback defaults
                setSettings({
                    default_interest_rate_annual: 9.9,
                    min_down_payment_percent: 20,
                    max_term_years: 35,
                    legal_notice: 'Simulação apenas para fins informativos.',
                });
                setDownPayment(propertyValue * 0.2);
            } finally {
                setLoading(false);
            }
        };

        if (propertyValue > 0) {
            fetchSettings();
        }
    }, [propertyValue, propertyId]);

    const calculate = (): SimulationResult => {
        const financedValue = Math.max(0, propertyValue - downPayment);
        const monthlyRate = interestRate / 12 / 100;
        const numberOfInstallments = termYears * 12;

        if (financedValue <= 0 || monthlyRate <= 0) {
            return {
                monthlyInstallment: 0,
                totalPaid: 0,
                totalInterest: 0,
                financedValue: 0,
                numberOfInstallments: 0,
            };
        }

        const monthlyInstallment =
            (financedValue * (monthlyRate * Math.pow(1 + monthlyRate, numberOfInstallments))) /
            (Math.pow(1 + monthlyRate, numberOfInstallments) - 1);

        const totalPaid = monthlyInstallment * numberOfInstallments;
        const totalInterest = totalPaid - financedValue;

        return {
            monthlyInstallment,
            totalPaid,
            totalInterest,
            financedValue,
            numberOfInstallments,
        };
    };

    const saveSimulation = async (
        leadData: { name: string; whatsapp: string; income?: string },
        result: SimulationResult,
        propertyId?: string
    ) => {
        try {
            const { error } = await supabase.from('mortgage_simulations').insert({
                property_id: propertyId,
                property_value: propertyValue,
                down_payment: downPayment,
                financed_value: result.financedValue,
                term_years: termYears,
                interest_rate_annual: interestRate,
                monthly_installment: result.monthlyInstallment,
                total_paid: result.totalPaid,
                lead_name: leadData.name,
                lead_whatsapp: leadData.whatsapp,
                lead_income: leadData.income ? parseFloat(leadData.income) : null,
            });

            if (error) throw error;

            toast({
                title: "Sucesso!",
                description: "Simulação enviada. Um corretor entrará em contato.",
            });
            return true;
        } catch (error) {
            console.error('Error saving simulation:', error);
            toast({
                title: "Erro",
                description: "Não foi possível enviar sua simulação. Tente novamente.",
                variant: "destructive",
            });
            return false;
        }
    };

    return {
        settings,
        loading,
        downPayment,
        setDownPayment,
        termYears,
        setTermYears,
        interestRate,
        setInterestRate,
        calculate,
        saveSimulation,
        propertyValue,
        setPropertyValue,
    };
};
