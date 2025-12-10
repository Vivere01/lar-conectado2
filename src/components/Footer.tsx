import { Link } from 'react-router-dom';
import { Home, Mail, Phone, MapPin, Instagram, Facebook } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-foreground text-background">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <Home className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-serif font-bold">ImobPrime</span>
            </Link>
            <p className="text-background/70 text-sm">
              Sua imobiliária de confiança. Encontre o imóvel dos seus sonhos com a gente.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-serif font-semibold text-lg mb-4">Links Rápidos</h4>
            <nav className="flex flex-col gap-2">
              <Link to="/" className="text-background/70 hover:text-background transition-colors">
                Início
              </Link>
              <Link to="/imoveis" className="text-background/70 hover:text-background transition-colors">
                Imóveis
              </Link>
              <Link to="/contato" className="text-background/70 hover:text-background transition-colors">
                Contato
              </Link>
            </nav>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif font-semibold text-lg mb-4">Contato</h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-background/70">
                <Phone className="w-4 h-4" />
                <span>(11) 99999-9999</span>
              </div>
              <div className="flex items-center gap-2 text-background/70">
                <Mail className="w-4 h-4" />
                <span>contato@imobprime.com</span>
              </div>
              <div className="flex items-start gap-2 text-background/70">
                <MapPin className="w-4 h-4 mt-0.5" />
                <span>Av. Principal, 1000 - Centro<br />São Paulo - SP</span>
              </div>
            </div>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-serif font-semibold text-lg mb-4">Redes Sociais</h4>
            <div className="flex items-center gap-4">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-background/10 text-center text-background/50 text-sm">
          <p>&copy; {new Date().getFullYear()} ImobPrime. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
