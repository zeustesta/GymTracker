import { InputWrapper, Switch, SwitchProps } from "@mantine/core";
import { ReactNode } from "react";
import { LabelConAyuda } from "./LabelConAyuda";

interface SwitchActivoProps extends Omit<SwitchProps, 'label' | 'description'> {
  label?: string;
  /** Aclaracion del campo, en un tooltip junto a la etiqueta. */
  ayuda?: ReactNode;
}

/**
 * Switch con la etiqueta arriba (como el resto de los inputs) en lugar de al costado.
 * Recibe lo mismo que un Switch: `{...form.getInputProps('activo', { type: 'checkbox' })}`.
 */
export function SwitchActivo({ label = "Activo", ayuda, error, id, ...props }: SwitchActivoProps) {
  const inputId = id ?? 'switch-activo';

  return (
    <InputWrapper label={<LabelConAyuda label={label} ayuda={ayuda} />} labelProps={{ htmlFor: inputId }} error={error}>
      {/* Mismo alto que un input, para que el switch quede alineado con los campos de al lado. */}
      <div style={{ display: 'flex', alignItems: 'center', minHeight: 'calc(2.25rem * var(--mantine-scale))' }}>
        <Switch id={inputId} {...props} />
      </div>
    </InputWrapper>
  );
}
