import { Link } from 'react-router-dom';
import { Bed, Bath, Car, Maximize, MapPin, Calculator } from 'lucide-react';
import { Property, propertyTypeLabels, transactionTypeLabels } from '@/types/property';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const mainImage = property.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop';

  return (
    <div className="group block bg-card rounded-xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 animate-fade-up">
      <Link to={`/imovel/${property.id}`}>
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={mainImage}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge className="bg-primary text-primary-foreground">
              {propertyTypeLabels[property.property_type]}
            </Badge>
            <Badge className="bg-accent text-accent-foreground">
              {transactionTypeLabels[property.transaction_type]}
            </Badge>
          </div>
          {property.featured && (
            <Badge className="absolute top-3 right-3 bg-gold text-accent-foreground">
              Destaque
            </Badge>
          )}
        </div>

        {/* Content */}
        <div className="p-4 md:p-5">
          <h3 className="font-serif text-lg md:text-xl font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {property.title}
          </h3>

          <div className="flex items-center gap-1 mt-2 text-muted-foreground">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm line-clamp-1">
              {property.neighborhood}, {property.city}
            </span>
          </div>

          {/* Features */}
          <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
            {property.bedrooms > 0 && (
              <div className="flex items-center gap-1">
                <Bed className="w-4 h-4" />
                <span>{property.bedrooms}</span>
              </div>
            )}
            {property.bathrooms > 0 && (
              <div className="flex items-center gap-1">
                <Bath className="w-4 h-4" />
                <span>{property.bathrooms}</span>
              </div>
            )}
            {property.parking_spots > 0 && (
              <div className="flex items-center gap-1">
                <Car className="w-4 h-4" />
                <span>{property.parking_spots}</span>
              </div>
            )}
            {property.area_sqm && (
              <div className="flex items-center gap-1">
                <Maximize className="w-4 h-4" />
                <span>{property.area_sqm}m²</span>
              </div>
            )}
          </div>

          {/* Price */}
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex flex-col">
              {property.transaction_type !== 'aluguel' && (
                <span className="text-xl md:text-2xl font-bold text-primary">
                  {formatPrice(property.price)}
                </span>
              )}
              {(property.transaction_type === 'aluguel' || property.transaction_type === 'venda_aluguel') && property.rent_price && (
                <span className="text-sm text-muted-foreground">
                  Aluguel: {formatPrice(property.rent_price)}/mês
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>

      {/* Botão Simulação de Entrada */}
      <div className="px-4 pb-4 md:px-5 md:pb-5">
        <Link to={`/imovel/${property.id}#simulacao`}>
          <Button
            className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
            size="lg"
          >
            <Calculator className="w-5 h-5 mr-2" />
            Simulação de Entrada
          </Button>
        </Link>
      </div>
    </div>
  );
}
