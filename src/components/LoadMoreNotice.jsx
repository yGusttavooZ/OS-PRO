import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Aviso de lista cortada: quando há mais registros além dos exibidos,
 * a tela mostra isto em vez de fingir que a lista (ou o total) acabou.
 */
export default function LoadMoreNotice({ hasMore, truncated, loading, onLoadMore, label }) {
  if (!hasMore && !truncated) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
      <p>
        {truncated
          ? "A busca varreu muitos registros e pode não mostrar resultados mais antigos. Refine o termo buscado."
          : label || "Existem mais registros além dos exibidos. Totais e listas abaixo estão parciais."}
      </p>
      {hasMore && onLoadMore && (
        <Button type="button" size="sm" variant="outline" onClick={onLoadMore} disabled={loading}>
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          Carregar mais
        </Button>
      )}
    </div>
  );
}
