import { Link } from 'react-router-dom';
import { ArrowRight, Shield, Clock, Award } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { HeroSection } from '@/components/HeroSection';
import { PropertyCard } from '@/components/PropertyCard';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { Button } from '@/components/ui/button';
import { useFeaturedProperties } from '@/hooks/useProperties';

const Index = () => {
  const { data: featuredProperties, isLoading } = useFeaturedProperties();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <HeroSection />

        {/* Featured Properties */}
        <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
                Destaques
              </span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
                Imóveis em Destaque
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Confira nossa seleção especial de imóveis com as melhores condições
              </p>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-card rounded-xl h-96 animate-pulse" />
                ))}
              </div>
            ) : featuredProperties && featuredProperties.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProperties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p>Nenhum imóvel em destaque no momento.</p>
              </div>
            )}

            <div className="text-center mt-12">
              <Button variant="outline" size="lg" asChild>
                <Link to="/imoveis">
                  Ver Todos os Imóveis
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="py-16 md:py-24 bg-muted">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
                Por que escolher a ImobPrime?
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-card rounded-xl p-8 text-center shadow-card hover:shadow-card-hover transition-all">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full hero-gradient flex items-center justify-center">
                  <Shield className="w-8 h-8 text-primary-foreground" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-foreground mb-3">
                  Segurança Total
                </h3>
                <p className="text-muted-foreground">
                  Todas as transações são seguras e transparentes, com documentação verificada.
                </p>
              </div>

              <div className="bg-card rounded-xl p-8 text-center shadow-card hover:shadow-card-hover transition-all">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full gold-gradient flex items-center justify-center">
                  <Clock className="w-8 h-8 text-accent-foreground" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-foreground mb-3">
                  Atendimento Rápido
                </h3>
                <p className="text-muted-foreground">
                  Nossa equipe está sempre pronta para atender você de forma ágil e eficiente.
                </p>
              </div>

              <div className="bg-card rounded-xl p-8 text-center shadow-card hover:shadow-card-hover transition-all">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full hero-gradient flex items-center justify-center">
                  <Award className="w-8 h-8 text-primary-foreground" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-foreground mb-3">
                  Experiência Comprovada
                </h3>
                <p className="text-muted-foreground">
                  Mais de 10 anos no mercado imobiliário com milhares de clientes satisfeitos.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 md:py-24 hero-gradient">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary-foreground mb-4">
              Pronto para encontrar seu novo lar?
            </h2>
            <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto mb-8">
              Entre em contato conosco e descubra as melhores oportunidades do mercado.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" size="xl" asChild>
                <Link to="/imoveis">Ver Imóveis</Link>
              </Button>
              <Button variant="heroOutline" size="xl" asChild>
                <Link to="/contato">Fale Conosco</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
