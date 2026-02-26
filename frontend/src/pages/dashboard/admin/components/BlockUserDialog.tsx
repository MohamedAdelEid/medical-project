import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface BlockUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  actionType: 'single' | 'bulk'
  selectedCount: number
  isBlocked: boolean
  onConfirm: () => void
}

export function BlockUserDialog({
  open,
  onOpenChange,
  actionType,
  selectedCount,
  isBlocked,
  onConfirm,
}: BlockUserDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-right">
            {isBlocked ? 'تأكيد فك الحظر' : 'تأكيد الحظر'}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-right">
            {isBlocked
              ? actionType === 'single'
                ? 'هل أنت متأكد من فك حظر هذا المستخدم؟ سيتمكن من تسجيل الدخول.'
                : `هل أنت متأكد من فك حظر ${selectedCount} مستخدم؟ سيتمكنوا من تسجيل الدخول.`
              : actionType === 'single'
                ? 'هل أنت متأكد من حظر هذا المستخدم؟ لن يتمكن من تسجيل الدخول.'
                : `هل أنت متأكد من حظر ${selectedCount} مستخدم؟ لن يتمكنوا من تسجيل الدخول.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row-reverse gap-2">
          <AlertDialogAction
            onClick={onConfirm}
            className={
              isBlocked
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-orange-500 text-white hover:bg-orange-600'
            }
          >
            {isBlocked ? 'فك الحظر' : 'حظر'}
          </AlertDialogAction>
          <AlertDialogCancel>إلغاء</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
