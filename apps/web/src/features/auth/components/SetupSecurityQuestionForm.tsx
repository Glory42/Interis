import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useSetSecurityQuestion } from "@/features/auth/hooks/useAuth";
import { FormField } from "@/components/ui/FormField";
import { localizedApiErrorMessage } from "@/lib/api-error-message";

const ANSWER_MAX = 200;

// Prompts only fill the field; the person still owns the wording.
const PROMPTS = [
  { chipKey: "auth.setupQuestion.prompts.firstCinemaChip", questionKey: "auth.setupQuestion.prompts.firstCinemaQuestion" },
  { chipKey: "auth.setupQuestion.prompts.mostRewatchedChip", questionKey: "auth.setupQuestion.prompts.mostRewatchedQuestion" },
  { chipKey: "auth.setupQuestion.prompts.streetChip", questionKey: "auth.setupQuestion.prompts.streetQuestion" },
] as const;

export const SetupSecurityQuestionForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { mutateAsync: setSecurityQuestion, isPending } = useSetSecurityQuestion();

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    try {
      await setSecurityQuestion({ question: question.trim(), answer });
      await navigate({ to: "/" });
    } catch (error) {
      setFormError(
        localizedApiErrorMessage(error) ?? t("auth.errors.unexpected"),
      );
    }
  };

  return (
    <div>
      <h1 className="display-2 leading-tight text-foreground">{t("auth.setupQuestion.title")}</h1>
      <p className="body mt-2 text-muted-foreground">
        {t("auth.setupQuestion.subtitle")}
      </p>

      <form className="mt-6 space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        <div>
          <p className="kicker mb-1.5 text-muted-foreground">{t("auth.setupQuestion.pickOne")}</p>
          <div className="flex flex-wrap gap-2">
            {PROMPTS.map((prompt) => {
              const questionText = t(prompt.questionKey);
              return (
                <button
                  key={prompt.chipKey}
                  type="button"
                  aria-pressed={question === questionText}
                  onClick={() => setQuestion(questionText)}
                  className="body-s rounded-[2px] border border-[color:var(--line)] px-2.5 py-1 text-muted-foreground hover:text-foreground aria-pressed:border-[color:var(--primary)] aria-pressed:text-foreground"
                >
                  {t(prompt.chipKey)}
                </button>
              );
            })}
          </div>
        </div>

        <FormField
          id="security-question-question"
          name="question"
          label={t("auth.setupQuestion.questionLabel")}
          autoComplete="off"
          minLength={4}
          maxLength={200}
          value={question}
          onValueChange={setQuestion}
          required
        />
        <div>
          <FormField
            id="security-question-answer"
            name="answer"
            label={t("auth.setupQuestion.answerLabel")}
            autoComplete="off"
            maxLength={ANSWER_MAX}
            value={answer}
            onValueChange={setAnswer}
            required
          />
          <p className="mono-meta mt-1 flex justify-between text-muted-foreground">
            <span>{t("auth.setupQuestion.answerHint")}</span>
            <span>{`${answer.length} / ${ANSWER_MAX}`}</span>
          </p>
        </div>

        {formError ? (
          <p role="alert" className="body-s text-[color:var(--danger)]">
            {formError}
          </p>
        ) : null}

        <Button className="w-full" size="md" type="submit" disabled={isPending || question.trim().length < 4 || !answer.trim()}>
          {isPending ? t("auth.setupQuestion.saving") : t("auth.setupQuestion.submit")}
        </Button>
      </form>
    </div>
  );
};
