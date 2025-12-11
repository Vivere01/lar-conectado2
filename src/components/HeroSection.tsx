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
    <section className="relative px-4 py-6 md:py-8 lg:px-8">
      {/* "Frame" Container */}
      <div className="relative mx-auto max-w-[1400px] rounded-[2.5rem] overflow-hidden min-h-[85vh] flex items-center justify-center shadow-2xl">

        {/* Background Image & Overlay */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&h=1080&fit=crop')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-teal-900/90 via-teal-900/40 to-teal-900/10" />

        {/* Decorative elements */}
        <div className="absolute top-10 right-10 w-32 h-32 bg-gold/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-10 left-10 w-40 h-40 bg-teal/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 text-center md:text-left">
          <div className="grid md:grid-cols-2 gap-12 items-center">

            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white text-sm font-medium mb-6 border border-white/20">
                <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
                Novos lançamentos disponíveis
              </div>

              <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-white leading-[1.1] mb-6 drop-shadow-sm">
                Encontre o <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold to-amber-200">
                  Lugar Perfeito
                </span> <br />
                Para Viver
              </h1>

              <p className="text-lg md:text-xl text-white/90 max-w-lg mb-10 leading-relaxed drop-shadow-sm">
                Descubra imóveis exclusivos com a melhor curadoria do mercado. Compra, venda e aluguel com segurança e agilidade.
              </p>

              {/* Stats - Horizontal on desktop */}
              <div className="flex flex-wrap gap-8 text-white/80">
                <div>
                  <div className="text-2xl font-bold text-white">500+</div>
                  <div className="text-xs uppercase tracking-wider">Imóveis</div>
                </div>
                <div className="w-px h-10 bg-white/20" />
                <div>
                  <div className="text-2xl font-bold text-white">1000+</div>
                  <div className="text-xs uppercase tracking-wider">Clientes</div>
                </div>
                <div className="w-px h-10 bg-white/20" />
                <div>
                  <div className="text-2xl font-bold text-white">10+</div>
                  <div className="text-xs uppercase tracking-wider">Anos</div>
                </div>
              </div>
            </div>

            {/* Search Card - Floating Glassmorphism */}
            <div className="w-full max-w-md mx-auto md:ml-auto animate-fade-up" style={{ animationDelay: '0.2s' }}>
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 md:p-8 rounded-3xl shadow-2xl relative overflow-hidden group">
                {/* Shine effect */}
                <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                <h3 className="text-2xl font-serif font-semibold text-white mb-6">
                  Busque seu imóvel
                </h3>

                <form onSubmit={handleSearch} className="space-y-4 relative z-10">
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-wider text-white/70 font-semibold ml-1">Localização</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/70" />
                      <Input
                        type="text"
                        placeholder="Ex: Centro, Jardins..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-12 h-12 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 focus:border-white/40 transition-all rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wider text-white/70 font-semibold ml-1">Tipo</label>
                      <Select value={propertyType} onValueChange={setPropertyType}>
                        <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white focus:bg-white/20 focus:border-white/40 rounded-xl">
                          <SelectValue placeholder="Tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="casa">Casa</SelectItem>
                          <SelectItem value="apartamento">Apto</SelectItem>
                          <SelectItem value="terreno">Terreno</SelectItem>
                          <SelectItem value="comercial">Comercial</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wider text-white/70 font-semibold ml-1">Finalidade</label>
                      <Select value={transactionType} onValueChange={setTransactionType}>
                        <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white focus:bg-white/20 focus:border-white/40 rounded-xl">
                          <SelectValue placeholder="Finalidade" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="venda">Comprar</SelectItem>
                          <SelectItem value="aluguel">Alugar</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button type="submit" size="lg" className="w-full bg-gold hover:bg-gold-light text-white font-semibold rounded-xl h-12 shadow-lg hover:shadow-gold/50 transition-all mt-2">
                    <Search className="w-5 h-5 mr-2" />
                    Buscar Agora
                  </Button>
                </form>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
