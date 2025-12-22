import { useEffect, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Home } from 'lucide-react';

interface LoadingSimulationDialogProps {
    isOpen: boolean;
}

export function LoadingSimulationDialog({ isOpen }: LoadingSimulationDialogProps) {
    const [dots, setDots] = useState('');

    useEffect(() => {
        if (!isOpen) return;

        const interval = setInterval(() => {
            setDots(prev => {
                if (prev === '...') return '';
                return prev + '.';
            });
        }, 500);

        return () => clearInterval(interval);
    }, [isOpen]);

    return (
        <Dialog open={isOpen}>
            <DialogContent
                className="sm:max-w-md border-none shadow-2xl bg-white/95 backdrop-blur-sm [&>button]:hidden"
            >
                <div className="flex flex-col items-center justify-center py-8 px-4">
                    {/* Animated House Icon */}
                    <div className="relative mb-6">
                        <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-2xl animate-pulse" />
                        <div className="relative animate-bounce-slow">
                            <Home
                                className="w-24 h-24 text-emerald-500"
                                strokeWidth={1.5}
                            />
                        </div>
                    </div>

                    {/* Loading Text */}
                    <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground text-center mb-2">
                        Aguarde sua simulação{dots}
                    </h1>

                    <p className="text-muted-foreground text-center text-sm">
                        Estamos calculando as melhores condições para você
                    </p>

                    {/* Progress Bar */}
                    <div className="w-full max-w-xs mt-6 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-emerald-500 to-green-600 animate-progress rounded-full" />
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
