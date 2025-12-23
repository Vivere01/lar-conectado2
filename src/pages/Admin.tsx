import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, EyeOff, Star, Users, Loader2, Calculator } from 'lucide-react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useAdminProperties, useDeleteProperty, useUpdateProperty } from '@/hooks/useProperties';
import { useContacts, useDeleteContact } from '@/hooks/useContacts';
import { PropertyForm } from '@/components/admin/PropertyForm';
import { LeadsKanban } from '@/components/admin/LeadsKanban';
import { MortgageSettingsForm } from '@/components/admin/MortgageSettingsForm';
import { MortgageSimulationsList } from '@/components/admin/MortgageSimulationsList';
import { PropertyMortgageSettingsForm } from '@/components/admin/PropertyMortgageSettingsForm';
import { propertyTypeLabels, transactionTypeLabels, Property } from '@/types/property';
import { X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Admin() {
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const { data: properties, isLoading: propertiesLoading } = useAdminProperties();
  const { data: contacts, isLoading: contactsLoading } = useContacts();
  const deleteProperty = useDeleteProperty();
  const updateProperty = useUpdateProperty();
  const deleteContact = useDeleteContact();

  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [mortgageProperty, setMortgageProperty] = useState<Property | null>(null);
  const [deletePropertyId, setDeletePropertyId] = useState<string | null>(null);
  const [deleteContactId, setDeleteContactId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      navigate('/login');
    }
  }, [user, isAdmin, authLoading, navigate]);

  const handleDelete = async () => {
    if (!deletePropertyId) return;
    try {
      await deleteProperty.mutateAsync(deletePropertyId);
      toast({ title: 'Imóvel excluído com sucesso' });
    } catch (error) {
      toast({ title: 'Erro ao excluir', variant: 'destructive' });
    }
    setDeletePropertyId(null);
  };

  const handleDeleteContact = async () => {
    if (!deleteContactId) return;
    try {
      await deleteContact.mutateAsync(deleteContactId);
      toast({ title: 'Contato excluído com sucesso' });
    } catch (error) {
      toast({ title: 'Erro ao excluir', variant: 'destructive' });
    }
    setDeleteContactId(null);
  };

  const toggleActive = async (property: Property) => {
    try {
      await updateProperty.mutateAsync({
        id: property.id,
        active: !property.active,
      });
      toast({ title: property.active ? 'Imóvel desativado' : 'Imóvel ativado' });
    } catch (error) {
      toast({ title: 'Erro ao atualizar', variant: 'destructive' });
    }
  };

  const toggleFeatured = async (property: Property) => {
    try {
      await updateProperty.mutateAsync({
        id: property.id,
        featured: !property.featured,
      });
      toast({ title: property.featured ? 'Destaque removido' : 'Adicionado aos destaques' });
    } catch (error) {
      toast({ title: 'Erro ao atualizar', variant: 'destructive' });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-muted">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
            Painel Administrativo
          </h1>
        </div>

        <Tabs defaultValue="properties" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="properties">Imóveis</TabsTrigger>
            <TabsTrigger value="contacts">
              <Users className="w-4 h-4 mr-2" />
              Contatos
            </TabsTrigger>
            <TabsTrigger value="mortgage">
              <Calculator className="w-4 h-4 mr-2" />
              Financiamento
            </TabsTrigger>
          </TabsList>

          <TabsContent value="properties" className="space-y-6">
            <div className="flex justify-end">
              <Button onClick={() => { setEditingProperty(null); setShowForm(true); }}>
                <Plus className="w-4 h-4 mr-2" />
                Novo Imóvel
              </Button>
            </div>

            {propertiesLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : properties && properties.length > 0 ? (
              <div className="bg-card rounded-xl shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Imóvel</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Tipo</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Preço</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {properties.map((property) => (
                        <tr key={property.id} className="hover:bg-muted/50">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={property.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=100&h=100&fit=crop'}
                                alt={property.title}
                                className="w-12 h-12 rounded-lg object-cover"
                              />
                              <div>
                                <div className="font-medium text-foreground line-clamp-1">
                                  {property.title}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {property.neighborhood}, {property.city}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <Badge variant="outline">
                              {propertyTypeLabels[property.property_type]}
                            </Badge>
                          </td>
                          <td className="px-4 py-4 font-medium">
                            {formatPrice(property.price)}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge className={property.active ? 'bg-green-500' : 'bg-muted'}>
                                {property.active ? 'Ativo' : 'Inativo'}
                              </Badge>
                              {property.featured && (
                                <Badge className="bg-gold">Destaque</Badge>
                              )}
                              {property.property_mortgage_settings?.[0]?.use_custom_settings && (
                                <Badge variant="outline" className="border-primary text-primary font-bold">
                                  <Calculator className="w-3 h-3 mr-1" />
                                  Financ. Exclusivo
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setMortgageProperty(property)}
                                title="Configurar Financiamento"
                              >
                                <Calculator className="w-4 h-4 text-primary" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => toggleFeatured(property)}
                                title={property.featured ? 'Remover destaque' : 'Destacar'}
                              >
                                <Star className={`w-4 h-4 ${property.featured ? 'fill-gold text-gold' : ''}`} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => toggleActive(property)}
                                title={property.active ? 'Desativar' : 'Ativar'}
                              >
                                {property.active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => { setEditingProperty(property); setShowForm(true); }}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeletePropertyId(property.id)}
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 bg-card rounded-xl">
                <p className="text-muted-foreground mb-4">Nenhum imóvel cadastrado</p>
                <Button onClick={() => setShowForm(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar primeiro imóvel
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="contacts" className="space-y-6">
            {contactsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : contacts && contacts.length > 0 ? (
              <LeadsKanban contacts={contacts || []} />
            ) : (
              <div className="text-center py-12 bg-card rounded-xl">
                <p className="text-muted-foreground">Nenhum contato recebido</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="mortgage" className="space-y-6">
            <div className="bg-card p-6 rounded-xl shadow-sm border border-border">
              <h2 className="text-xl font-bold mb-2 flex items-center">
                <Calculator className="w-5 h-5 mr-2 text-primary" />
                Gestão de Financiamento
              </h2>
              <p className="text-muted-foreground text-sm">
                Aqui você controla como o simulador de parcelas aparece para os seus clientes.
                Você pode definir uma configuração <strong>global</strong> abaixo, que será usada em todos os imóveis por padrão.
                Se desejar que um imóvel específico tenha taxas diferentes, vá na aba <strong>Imóveis</strong> e use o ícone de calculadora na linha correspondente.
              </p>
            </div>
            <MortgageSettingsForm />
            <MortgageSimulationsList />
          </TabsContent>
        </Tabs>
      </main>

      {/* Property Form Dialog */}
      {showForm && (
        <PropertyForm
          property={editingProperty}
          onClose={() => { setShowForm(false); setEditingProperty(null); }}
        />
      )}

      {/* Property Mortgage Settings Dialog */}
      {mortgageProperty && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4">
          <div className="bg-card rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-card p-4 border-b border-border flex items-center justify-between">
              <h2 className="text-xl font-serif font-bold">
                Configurar Financiamento
              </h2>
              <Button variant="ghost" size="icon" onClick={() => setMortgageProperty(null)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="p-6">
              <PropertyMortgageSettingsForm
                propertyId={mortgageProperty.id}
                propertyTitle={mortgageProperty.title}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Property Dialog */}
      <AlertDialog open={!!deletePropertyId} onOpenChange={() => setDeletePropertyId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir imóvel?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O imóvel será permanentemente removido.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Contact Dialog */}
      <AlertDialog open={!!deleteContactId} onOpenChange={() => setDeleteContactId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir contato?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteContact} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
