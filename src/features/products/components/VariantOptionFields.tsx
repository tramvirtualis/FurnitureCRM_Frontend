import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import FormField from '@/components/common/FormField'
import OptionSelect from '@/components/common/OptionSelect'
import type { CategoryAttribute } from '../types'

type Props<T extends FieldValues> = {
  control: Control<T>
  attributes: CategoryAttribute[]
  // Đường dẫn trong form của ô chọn thứ i, ví dụ options.0 hoặc variants.2.options.0
  nameOf: (index: number) => Path<T>
  idPrefix: string
  errorOf: (index: number) => string | undefined
}

// Một ô chọn cho mỗi thuộc tính trong bộ của loại sản phẩm. Giá trị đã ngừng dùng chỉ hiện
// khi biến thể đang có sẵn giá trị đó
export default function VariantOptionFields<T extends FieldValues>({
  control,
  attributes,
  nameOf,
  idPrefix,
  errorOf,
}: Props<T>) {
  return (
    <>
      {attributes.map((attribute, index) => {
        const id = `${idPrefix}-attr-${attribute.attributeId}`
        return (
          <FormField
            key={attribute.attributeId}
            id={id}
            label={attribute.name}
            required={attribute.required}
            error={errorOf(index)}
          >
            <Controller
              control={control}
              name={nameOf(index)}
              render={({ field }) => {
                const current = (field.value as string | undefined) ?? ''
                return (
                  <OptionSelect
                    id={id}
                    value={current}
                    onChange={field.onChange}
                    emptyLabel={attribute.required ? undefined : 'Không chọn'}
                    options={attribute.values
                      .filter((value) => value.active || String(value.id) === current)
                      .map((value) => ({
                        value: String(value.id),
                        label: value.active ? value.value : `${value.value} (ngừng dùng)`,
                      }))}
                  />
                )
              }}
            />
          </FormField>
        )
      })}
    </>
  )
}
