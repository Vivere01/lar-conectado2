-- Enum para tipo de imóvel
CREATE TYPE public.property_type AS ENUM ('casa', 'apartamento', 'terreno', 'comercial');

-- Enum para tipo de transação
CREATE TYPE public.transaction_type AS ENUM ('venda', 'aluguel', 'venda_aluguel');

-- Tabela de imóveis
CREATE TABLE public.properties (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  property_type property_type NOT NULL DEFAULT 'casa',
  transaction_type transaction_type NOT NULL DEFAULT 'venda',
  price DECIMAL(12,2) NOT NULL,
  rent_price DECIMAL(12,2),
  address TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'São Paulo',
  state TEXT NOT NULL DEFAULT 'SP',
  bedrooms INTEGER DEFAULT 0,
  bathrooms INTEGER DEFAULT 0,
  parking_spots INTEGER DEFAULT 0,
  area_sqm DECIMAL(10,2),
  images TEXT[] DEFAULT '{}',
  featured BOOLEAN DEFAULT false,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de contatos/leads
CREATE TABLE public.contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  message TEXT,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de usuários admin
CREATE TABLE public.admin_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Função para verificar se é admin
CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = _user_id
  )
$$;

-- RLS Policies para properties
CREATE POLICY "Imóveis ativos são públicos" ON public.properties
  FOR SELECT USING (active = true);

CREATE POLICY "Admins podem ver todos imóveis" ON public.properties
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins podem inserir imóveis" ON public.properties
  FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins podem atualizar imóveis" ON public.properties
  FOR UPDATE TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins podem deletar imóveis" ON public.properties
  FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

-- RLS Policies para contacts
CREATE POLICY "Qualquer um pode enviar contato" ON public.contacts
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins podem ver contatos" ON public.contacts
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins podem deletar contatos" ON public.contacts
  FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

-- RLS Policies para admin_users
CREATE POLICY "Admins podem ver admin_users" ON public.admin_users
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();