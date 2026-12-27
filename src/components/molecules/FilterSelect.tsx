import BaseTextField from '../atoms/BaseTextField.tsx';

interface FilterSelectProps {
  id: string;
  label: string;
  anyLabel: string;
  options: { value: number; label: string }[];
  value?: number;
  onChange: (value?: number) => void;
}

export default function FilterSelect({
  id,
  label,
  anyLabel,
  options,
  value,
  onChange,
}: Readonly<FilterSelectProps>) {
  return (
    <BaseTextField
      id={id}
      select
      fullWidth
      label={label}
      value={value ?? ''}
      onChange={({ target }) =>
        onChange(target.value ? Number(target.value) : undefined)
      }
      slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}
    >
      <option value="">{anyLabel}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </BaseTextField>
  );
}
