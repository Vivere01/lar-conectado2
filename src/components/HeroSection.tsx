import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Home, Building2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function HeroSection() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [transactionType, setTransactionType] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (propertyType) params.set('propertyType', propertyType);
    if (transactionType) params.set('transactionType', transactionType);
    navigate(`/imoveis?${params.toString()}`);
  };

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 hero-gradient" />
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&h=1080&fit=crop')] bg-cover bg-center opacity-20" />
      
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20 text-center">
        <div className="animate-fade-up">
          <span className="inline-block px-4 py-2 bg-primary-foreground/10 backdrop-blur-sm rounded-full text-primary-foreground text-sm font-medium mb-6">
            Sua nova casa está aqui
          </span>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-primary-foreground leading-tight mb-6">
            Encontre o Imóvel
            <br />
            <span className="text-gold-light">dos Seus Sonhos</span>
          </h1>
          
          <p className="text-lg md:text-xl text-primary-foreground/80 max-w-2xl mx-auto mb-10">
            Casas, apartamentos e muito mais. Compra, venda ou aluguel com a melhor imobiliária da região.
          </p>
        </div>

        {/* Search Form */}
        <form
          onSubmit={handleSearch}
          className="max-w-4xl mx-auto bg-card/95 backdrop-blur-md rounded-2xl p-4 md:p-6 shadow-lg animate-fade-up"
          style={{ animationDelay: '0.2s' }}
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative md:col-span-2">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar por bairro, cidade..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-12 bg-muted/50"
              />
            </div>

            <Select value={propertyType} onValueChange={setPropertyType}>
              <SelectTrigger className="h-12 bg-muted/50">
                <Home className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Tipo de imóvel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="casa">Casa</SelectItem>
                <SelectItem value="apartamento">Apartamento</SelectItem>
                <SelectItem value="terreno">Terreno</SelectItem>
                <SelectItem value="comercial">Comercial</SelectItem>
              </SelectContent>
            </Select>

            <Select value={transactionType} onValueChange={setTransactionType}>
              <SelectTrigger className="h-12 bg-muted/50">
                <Building2 className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Comprar/Alugar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="venda">Comprar</SelectItem>
                <SelectItem value="aluguel">Alugar</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" variant="gold" size="xl" className="w-full md:w-auto mt-4">
            <Search className="w-5 h-5 mr-2" />
            Buscar Imóveis
          </Button>
        </form>

        {/* Stats */}
        <div
          className="grid grid-cols-3 gap-6 max-w-2xl mx-auto mt-16 animate-fade-up"
          style={{ animationDelay: '0.4s' }}
        >
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-serif font-bold text-primary-foreground">500+</div>
            <div className="text-sm text-primary-foreground/70 mt-1">Imóveis</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-serif font-bold text-primary-foreground">1000+</div>
            <div className="text-sm text-primary-foreground/70 mt-1">Clientes</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-serif font-bold text-primary-foreground">10+</div>
            <div className="text-sm text-primary-foreground/70 mt-1">Anos</div>
          </div>
        </div>
      </div>
    </section>
  );
}
