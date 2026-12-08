import type { FieldErrors, Path, UseFormRegister } from 'react-hook-form'
import FormField from '@/components/common/FormField'
import { Input } from '@/components/ui/input'
import type { ProductInfoFormValues } from '../schemas'

type SpecsField = 'widthCm' | 'depthCm' | 'heightCm' | 'material' | 'warrantyMonths'

type Props<T extends ProductInfoFormValues> = {
  register: UseFormRegister<T>
  errors: FieldErrors<T>
}

const DIMENSIONS: { field: SpecsField; label: string }[] = [
  { field: 'widthCm', label: 'Rộng (cm)' },
  { field: 'depthCm', label: 'Sâu (cm)' },
  { field: 'heightCm', label: 'Cao (cm)' },
]

// Thông số cố định của sản phẩm, dùng chung cho form thêm và form sửa
export default function ProductSpecsFields<T extends ProductInfoFormValues>({
  register,
  errors,
}: Props<T>) {
  const errorOf = (field: SpecsField) =>
    (errors as FieldErrors<ProductInfoFormValues>)[field]?.message
  const field = (name: SpecsField) => register(name as Path<T>)

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm font-medium">Thông số</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {DIMENSIONS.map(({ field: name, label }) => (
          <FormField key={name} id={`product-${name}`} label={label} error={errorOf(name)}>
            <Input
              id={`product-${name}`}
              inputMode="numeric"
              aria-invalid={!!errorOf(name)}
              {...field(name)}
            />
          </FormField>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
        <FormField id="product-material" label="Chất liệu chính" error={errorOf('material')}>
          <Input
            id="product-material"
            placeholder="Khung gỗ dầu, nệm mút D40"
            aria-invalid={!!errorOf('material')}
            {...field('material')}
          />
        </FormField>
        <FormField
          id="product-warrantyMonths"
          label="Bảo hành (tháng)"
          error={errorOf('warrantyMonths')}
        >
          <Input
            id="product-warrantyMonths"
            inputMode="numeric"
            aria-invalid={!!errorOf('warrantyMonths')}
            {...field('warrantyMonths')}
          />
        </FormField>
      </div>
    </fieldset>
  )
}
