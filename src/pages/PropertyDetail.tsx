import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Bed, Bath, Car, Maximize, MapPin, Share2 } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ContactForm } from '@/components/ContactForm';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { useProperty } from '@/hooks/useProperties';
import { propertyTypeLabels, transactionTypeLabels } from '@/types/property';
import { useToast } from '@/hooks/use-toast';
import { MortgageSimulation } from '@/components/MortgageSimulation';

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: property, isLoading } = useProperty(id || '');
  const { toast } = useToast();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: 'Link copiado!',
      description: 'Compartilhe com seus amigos.',
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-background">
          <div className="container mx-auto px-4 py-8">
            <div className="animate-pulse space-y-6">
              <div className="h-96 bg-muted rounded-xl" />
              <div className="h-8 bg-muted rounded w-1/2" />
              <div className="h-4 bg-muted rounded w-1/4" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-background flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-serif font-bold text-foreground mb-4">
              Imóvel não encontrado
            </h1>
            <Button asChild>
              <Link to="/imoveis">Ver outros imóveis</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const images = property.images?.length > 0
    ? property.images
    : ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&h=800&fit=crop'];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-background">
        <div className="container mx-auto px-4 py-8">
          {/* Back Button */}
          <Link
            to="/imoveis"
            className="inline-flex items-center text-muted-foreground hover:text-primary mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para imóveis
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Gallery */}

              {/* Gallery */}
              <div className="rounded-xl overflow-hidden bg-muted">
                <Carousel className="w-full">
                  <CarouselContent>
                    {images.map((img, index) => (
                      <CarouselItem key={index}>
                        <div className="aspect-video w-full relative overflow-hidden">
                          <img
                            src={img}
                            alt={`${property.title} - Imagem ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  {images.length > 1 && (
                    <>
                      <CarouselPrevious className="left-4" />
                      <CarouselNext className="right-4" />
                    </>
                  )}
                </Carousel>
              </div>

              {/* Info */}
              <div className="bg-card rounded-xl p-6 shadow-card">
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge className="bg-primary text-primary-foreground">
                    {propertyTypeLabels[property.property_type]}
                  </Badge>
                  <Badge className="bg-accent text-accent-foreground">
                    {transactionTypeLabels[property.transaction_type]}
                  </Badge>
                  {property.featured && (
                    <Badge className="bg-gold text-accent-foreground">Destaque</Badge>
                  )}
                </div>

                <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-2">
                  {property.title}
                </h1>

                <div className="flex items-center gap-2 text-muted-foreground mb-6">
                  <MapPin className="w-5 h-5" />
                  <span>{property.address}, {property.neighborhood} - {property.city}/{property.state}</span>
                </div>

                {/* Features */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {property.bedrooms > 0 && (
                    <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                      <Bed className="w-6 h-6 text-primary" />
                      <div>
                        <div className="font-semibold">{property.bedrooms}</div>
                        <div className="text-sm text-muted-foreground">Quartos</div>
                      </div>
                    </div>
                  )}
                  {property.bathrooms > 0 && (
                    <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                      <Bath className="w-6 h-6 text-primary" />
                      <div>
                        <div className="font-semibold">{property.bathrooms}</div>
                        <div className="text-sm text-muted-foreground">Banheiros</div>
                      </div>
                    </div>
                  )}
                  {property.parking_spots > 0 && (
                    <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                      <Car className="w-6 h-6 text-primary" />
                      <div>
                        <div className="font-semibold">{property.parking_spots}</div>
                        <div className="text-sm text-muted-foreground">Vagas</div>
                      </div>
                    </div>
                  )}
                  {property.area_sqm && (
                    <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                      <Maximize className="w-6 h-6 text-primary" />
                      <div>
                        <div className="font-semibold">{property.area_sqm}m²</div>
                        <div className="text-sm text-muted-foreground">Área</div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Description */}
                {property.description && (
                  <div>
                    <h2 className="text-xl font-serif font-semibold text-foreground mb-3">
                      Descrição
                    </h2>
                    <p className="text-muted-foreground whitespace-pre-line">
                      {property.description}
                    </p>
                  </div>
                )}

                <div className="pt-6 border-t border-border">
                  <MortgageSimulation propertyValue={property.price} propertyId={property.id} />
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Price Card */}
              <div className="bg-card rounded-xl p-6 shadow-card sticky top-24">
                <div className="mb-6">
                  {property.transaction_type !== 'aluguel' && (
                    <div className="text-3xl font-bold text-primary">
                      {formatPrice(property.price)}
                    </div>
                  )}
                  {(property.transaction_type === 'aluguel' || property.transaction_type === 'venda_aluguel') && property.rent_price && (
                    <div className="text-lg text-muted-foreground">
                      Aluguel: {formatPrice(property.rent_price)}/mês
                    </div>
                  )}
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleShare}
                  className="mb-6"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Compartilhar
                </Button>

                <div className="border-t border-border pt-6">
                  <h3 className="font-serif font-semibold text-foreground mb-4">
                    Tenho interesse
                  </h3>
                  <ContactForm propertyId={property.id} propertyTitle={property.title} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <WhatsAppButton
        message={`Olá! Tenho interesse no imóvel: ${property.title}`}
      />
    </div>
  );
}
