import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { MortgageSimulation } from '@/components/MortgageSimulation';

export default function MortgageSimulatorPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-background">
                <div className="container mx-auto px-4 py-8 max-w-2xl">
                    <h1 className="text-3xl font-serif font-bold text-foreground mb-6 text-center">
                        Simulador de Financiamento
                    </h1>
                    <MortgageSimulation propertyValue={0} />
                </div>
            </main>
            <Footer />
        </div>
    );
}
