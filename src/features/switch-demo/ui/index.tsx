import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/shared/ui/select";
import { stages, type Stage } from "@/entities/order";
export function SwitchDemo({
  stage,
  onChange,
}: {
  stage: Stage;
  onChange: (s: Stage) => void;
}) {
  return (
    <Select
      value={String(stage)}
      onValueChange={(v) => onChange(Number(v) as Stage)}
    >
      <SelectTrigger
        aria-label={"Деморежим: " + stages[stage]}
        className="demo"
      >
        <span>Демо</span>
        <span className="hidden sm:inline">{stages[stage]}</span>
      </SelectTrigger>
      <SelectContent align="end" position="popper">
        {stages.map((s, i) => (
          <SelectItem key={s} value={String(i)}>
            {s}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
