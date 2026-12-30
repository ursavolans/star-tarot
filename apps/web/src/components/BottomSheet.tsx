import { Drawer } from "@base-ui/react/drawer";
import { X } from "lucide-react";
import type { ReactNode, RefObject } from "react";
import { IconButton } from "./controls.tsx";
import { UndoBar } from "./UndoBar.tsx";

interface BottomSheetProps {
  open: boolean;
  title: string;
  closeLabel: string;
  onClose: () => void;
  /** Keeps the height stable while the content changes, for example search results. */
  full?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

export function BottomSheet({
  open,
  title,
  closeLabel,
  onClose,
  full = false,
  initialFocus,
  children,
}: BottomSheetProps) {
  return (
    <Drawer.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Drawer.VirtualKeyboardProvider>
        <Drawer.Portal>
          <Drawer.Backdrop className="sheet-backdrop" />
          <Drawer.Viewport className="sheet-viewport">
            <Drawer.Popup
              className={`sheet-panel ${full ? "is-full" : ""}`}
              initialFocus={initialFocus}
            >
              <div className="shrink-0 px-5 pt-2.5">
                <div className="mx-auto h-1 w-9 rounded-full bg-rule" />
                <div className="flex min-h-14 items-center justify-between gap-3">
                  <Drawer.Title className="font-display italic text-[22px] leading-tight">
                    {title}
                  </Drawer.Title>
                  <Drawer.Close
                    render={
                      <IconButton label={closeLabel} className="-mr-2">
                        <X size={20} />
                      </IconButton>
                    }
                  />
                </div>
              </div>
              <Drawer.Content className="sheet-body">{children}</Drawer.Content>
              <UndoBar />
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.VirtualKeyboardProvider>
    </Drawer.Root>
  );
}
