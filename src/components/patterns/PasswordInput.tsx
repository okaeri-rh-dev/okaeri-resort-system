import { useState } from "react";

import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type PasswordInputProps = Omit<InputProps, "type">;

/**
 * A password field with an eye button that shows or hides what was typed. It starts hidden,
 * and each field keeps its own state.
 *
 * @example
 * ```tsx
 * <PasswordInput id="password" autoComplete="current-password" value={password} onChange={...} />
 * ```
 */
export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className={cn("relative", className)}>
      <Input type={visible ? "text" : "password"} className="coarse:pr-11 pr-9" {...props} />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute top-0 right-0"
        onClick={() => setVisible(!visible)}
        aria-label="Show password"
        aria-pressed={visible}
      >
        <Icon className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
