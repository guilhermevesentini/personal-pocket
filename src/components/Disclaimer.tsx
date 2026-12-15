type Variant = "banner" | "compact";

const title = "Só sugestão — não é prescrição";

const body =
  "O Personal Pocket usa informações genéricas de treino e alimentação, ajustadas ao seu perfil. " +
  "Não leve as séries, cargas nem calorias como regra absoluta: respeite seus limites, " +
  "pare se sentir dor ou mal-estar e avance no seu ritmo. " +
  "Se você tem lesão, doença, restrição médica, gravidez ou qualquer condição especial, " +
  "consulte um médico, educador físico ou nutricionista antes de seguir o app. " +
  "Não nos responsabilizamos por mau uso do aplicativo nem por lesões, danos ou " +
  "resultados decorrentes do uso das sugestões.";

export function Disclaimer({ variant = "banner" }: { variant?: Variant }) {
  return (
    <aside
      className={variant === "compact" ? "disclaimer is-compact" : "disclaimer"}
      role="note"
      aria-label="Aviso de uso responsável"
    >
      <p className="disclaimer-kicker">Aviso importante</p>
      <strong>{title}</strong>
      <p>{body}</p>
    </aside>
  );
}
