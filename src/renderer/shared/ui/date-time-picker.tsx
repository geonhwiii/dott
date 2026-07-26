import { useEffect, useState } from 'react';
import { Calendar as CalendarIcon } from 'reicon-react/icons/Calendar';
import { Clock } from 'reicon-react/icons/Clock';
import { cn } from '@/renderer/shared/utils/cn';
import { Button, type buttonVariants } from '@/renderer/shared/ui/button';
import type { VariantProps } from 'class-variance-authority';
import { Input } from '@/renderer/shared/ui/input';
import { Calendar } from '@/renderer/shared/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/renderer/shared/ui/popover';
import { useLocale } from '@/renderer/shared/i18n';

interface DateTimePickerProps {
  value: string;
  onChange: (isoString: string) => void;
  className?: string;
  variant?: VariantProps<typeof buttonVariants>['variant'];
}

function toTimeValue(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function combineDateAndTime(date: Date, time: string): Date {
  const [hours, minutes] = time.split(':').map(Number);
  const combined = new Date(date);
  combined.setHours(hours || 0, minutes || 0, 0, 0);
  return combined;
}

export function DateTimePicker({ value, onChange, className, variant = 'outline' }: DateTimePickerProps) {
  const { intl } = useLocale();
  const selectedDate = new Date(value);
  const [open, setOpen] = useState(false);
  const [timeValue, setTimeValue] = useState(() => toTimeValue(selectedDate));

  useEffect(() => {
    setTimeValue(toTimeValue(new Date(value)));
  }, [value]);

  const handleSelectDate = (date: Date | undefined) => {
    if (!date) return;
    onChange(combineDateAndTime(date, timeValue).toISOString());
  };

  const handleTimeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    setTimeValue(next);
    if (!next) return;
    onChange(combineDateAndTime(selectedDate, next).toISOString());
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button variant={variant} size="sm" className={cn('justify-start gap-1.5 font-normal', className)}>
            <CalendarIcon className="size-3.5" />
            {selectedDate.toLocaleDateString(intl, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Button>
        }
      />
      <PopoverContent className="w-auto p-0">
        <Calendar mode="single" selected={selectedDate} onSelect={handleSelectDate} />
        <div className="flex items-center gap-2 border-t p-2.5">
          <Clock className="size-3.5 text-muted-foreground" />
          <Input type="time" className="w-fit" value={timeValue} onChange={handleTimeChange} />
        </div>
      </PopoverContent>
    </Popover>
  );
}
