import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useCreateProperty, useUpdateProperty } from '@/hooks/useProperties';
import { Property, PropertyType, TransactionType } from '@/types/property';
import { useToast } from '@/hooks/use-toast';

const propertySchema = z.object({
  title: z.string().min(3, 'Título deve ter pelo menos 3 caracteres'),
  description: z.string().optional(),
  property_type: z.enum(['casa', 'apartamento', 'terreno', 'comercial']),
  transaction_type: z.enum(['venda', 'aluguel', 'venda_aluguel']),
  price: z.number().min(0, 'Preço inválido'),
  rent_price: z.number().optional().nullable(),
  address: z.string().min(3, 'Endereço obrigatório'),
  neighborhood: z.string().min(2, 'Bairro obrigatório'),
  city: z.string().min(2, 'Cidade obrigatória'),
  state: z.string().min(2, 'Estado obrigatório'),
  bedrooms: z.number().min(0),
  bathrooms: z.number().min(0),
  parking_spots: z.number().min(0),
  area_sqm: z.number().optional().nullable(),
  featured: z.boolean(),
  active: z.boolean(),
});

type PropertyFormData = z.infer<typeof propertySchema>;

interface PropertyFormProps {
  property?: Property | null;
  onClose: () => void;
}

export function PropertyForm({ property, onClose }: PropertyFormProps) {
  const { toast } = useToast();
  const createProperty = useCreateProperty();
  const updateProperty = useUpdateProperty();
  const [images, setImages] = useState<string[]>(property?.images || []);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PropertyFormData>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      title: property?.title || '',
      description: property?.description || '',
      property_type: property?.property_type || 'casa',
      transaction_type: property?.transaction_type || 'venda',
      price: property?.price || 0,
      rent_price: property?.rent_price || null,
      address: property?.address || '',
      neighborhood: property?.neighborhood || '',
      city: property?.city || 'São Paulo',
      state: property?.state || 'SP',
      bedrooms: property?.bedrooms || 0,
      bathrooms: property?.bathrooms || 0,
      parking_spots: property?.parking_spots || 0,
      area_sqm: property?.area_sqm || null,
      featured: property?.featured || false,
      active: property?.active ?? true,
    },
  });

  const transactionType = watch('transaction_type');

  const addImage = () => {
    if (newImageUrl.trim()) {
      setImages([...images, newImageUrl.trim()]);
      setNewImageUrl('');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) {
      return;
    }

    setUploading(true);
    const file = e.target.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('property-images')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage
        .from('property-images')
        .getPublicUrl(filePath);

      setImages([...images, data.publicUrl]);
      toast({ title: 'Imagem enviada com sucesso' });
    } catch (error: any) {
      toast({
        title: 'Erro ao enviar imagem',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setUploading(false);
      // Reset input
      e.target.value = '';
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: PropertyFormData) => {
    try {
      const payload = {
        title: data.title,
        description: data.description || null,
        property_type: data.property_type,
        transaction_type: data.transaction_type,
        price: data.price,
        rent_price: data.rent_price || null,
        address: data.address,
        neighborhood: data.neighborhood,
        city: data.city,
        state: data.state,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        parking_spots: data.parking_spots,
        area_sqm: data.area_sqm || null,
        featured: data.featured,
        active: data.active,
        images,
      };

      if (property) {
        await updateProperty.mutateAsync({ id: property.id, ...payload });
        toast({ title: 'Imóvel atualizado com sucesso' });
      } else {
        await createProperty.mutateAsync(payload);
        toast({ title: 'Imóvel criado com sucesso' });
      }
      onClose();
    } catch (error) {
      toast({ title: 'Erro ao salvar', variant: 'destructive' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-card p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-xl font-serif font-bold">
            {property ? 'Editar Imóvel' : 'Novo Imóvel'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <Label>Título *</Label>
              <Input {...register('title')} placeholder="Ex: Casa moderna no centro" />
              {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <Label>Descrição</Label>
              <Textarea {...register('description')} rows={4} placeholder="Descreva o imóvel..." />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipo de Imóvel *</Label>
                <Select
                  value={watch('property_type')}
                  onValueChange={(v) => setValue('property_type', v as PropertyType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="casa">Casa</SelectItem>
                    <SelectItem value="apartamento">Apartamento</SelectItem>
                    <SelectItem value="terreno">Terreno</SelectItem>
                    <SelectItem value="comercial">Comercial</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Tipo de Transação *</Label>
                <Select
                  value={watch('transaction_type')}
                  onValueChange={(v) => setValue('transaction_type', v as TransactionType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="venda">Venda</SelectItem>
                    <SelectItem value="aluguel">Aluguel</SelectItem>
                    <SelectItem value="venda_aluguel">Venda ou Aluguel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Preço de Venda (R$) *</Label>
                <Input
                  type="number"
                  {...register('price', { valueAsNumber: true })}
                  placeholder="500000"
                />
                {errors.price && <p className="text-sm text-destructive mt-1">{errors.price.message}</p>}
              </div>

              {(transactionType === 'aluguel' || transactionType === 'venda_aluguel') && (
                <div>
                  <Label>Preço de Aluguel (R$/mês)</Label>
                  <Input
                    type="number"
                    {...register('rent_price', { valueAsNumber: true })}
                    placeholder="2500"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Location */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Localização</h3>
            <div>
              <Label>Endereço *</Label>
              <Input {...register('address')} placeholder="Rua, número" />
              {errors.address && <p className="text-sm text-destructive mt-1">{errors.address.message}</p>}
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Bairro *</Label>
                <Input {...register('neighborhood')} placeholder="Centro" />
                {errors.neighborhood && <p className="text-sm text-destructive mt-1">{errors.neighborhood.message}</p>}
              </div>
              <div>
                <Label>Cidade *</Label>
                <Input {...register('city')} placeholder="São Paulo" />
              </div>
              <div>
                <Label>Estado *</Label>
                <Input {...register('state')} placeholder="SP" maxLength={2} />
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Características</h3>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label>Quartos</Label>
                <Input type="number" {...register('bedrooms', { valueAsNumber: true })} min={0} />
              </div>
              <div>
                <Label>Banheiros</Label>
                <Input type="number" {...register('bathrooms', { valueAsNumber: true })} min={0} />
              </div>
              <div>
                <Label>Vagas</Label>
                <Input type="number" {...register('parking_spots', { valueAsNumber: true })} min={0} />
              </div>
              <div>
                <Label>Área (m²)</Label>
                <Input type="number" {...register('area_sqm', { valueAsNumber: true })} />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Imagens</h3>
            <div className="flex gap-2">
              <Input
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="URL da imagemou use o botão de upload"
                className="flex-1"
              />
              <Button type="button" variant="outline" onClick={addImage}>
                <Plus className="w-4 h-4" />
              </Button>

              <div className="relative">
                <input
                  type="file"
                  id="image-upload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => document.getElementById('image-upload')?.click()}
                  title="Upload de imagem"
                >
                  {uploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((img, idx) => (
                  <div key={idx} className="relative group">
                    <img src={img} alt="" className="w-full aspect-square object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Configurações</h3>
            <div className="flex items-center justify-between">
              <Label>Imóvel Ativo</Label>
              <Switch
                checked={watch('active')}
                onCheckedChange={(v) => setValue('active', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Destaque na Home</Label>
              <Switch
                checked={watch('featured')}
                onCheckedChange={(v) => setValue('featured', v)}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {property ? 'Salvar' : 'Criar Imóvel'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
