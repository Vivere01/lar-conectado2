import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Tenant {
    id: string;
    name: string;
    slug: string;
    logo_url?: string;
    primary_color?: string;
}

export const useTenant = () => {
    const [tenant, setTenant] = useState<Tenant | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTenant = async () => {
            try {
                // Lógica de detecção: 
                // 1. Pega o hostname (ex: vivere.larconectado.com.br ou localhost)
                // 2. No desenvolvimento, podemos forçar um slug via localStorage ou env
                let slug = 'vivere-imoveis'; // Padrão para teste/ meeting de hoje

                // Se estiver em produção, tenta pegar do subdomínio
                const hostname = window.location.hostname;
                if (!hostname.includes('localhost') && hostname.includes('.')) {
                    const parts = hostname.split('.');
                    if (parts.length >= 3) {
                        slug = parts[0]; // ex: 'vivere'.larconectado.com.br
                    }
                }

                const { data, error } = await supabase
                    .from('tenants')
                    .select('*')
                    .eq('slug', slug)
                    .single();

                if (error) throw error;
                setTenant(data);
            } catch (err) {
                console.error('Erro ao carregar tenant:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchTenant();
    }, []);

    return { tenant, loading };
};
