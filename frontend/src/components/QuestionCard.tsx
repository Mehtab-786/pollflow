import '../styles/questionCard.styles.css';
import type { QuestionCardProps } from '../types/poll.types';


export default function QuestionCard({
  form,
  index,
  onRemove,
  canRemove = false,
}: QuestionCardProps) {
  return (
    <div className="question-card">
      {/* Header */}
      <div className="question-card-header">
        <h3 className="question-card-title">
          <span>Question</span>
          <span className="question-badge">#{index + 1}</span>
        </h3>

        {canRemove && (
          <button
            type="button"
            className="btn-delete-question"
            onClick={onRemove}
            title="Delete this question"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
            Delete Question
          </button>
        )}
      </div>

      {/* Question Prompt */}
      <form.Field
        name={`questions[${index}].question`}
        children={(field: any) => (
          <div className="question-field-group">
            <label className="question-label" htmlFor={field.name}>Question</label>

            <input
              id={field.name}
              name={field.name}
              type="text"
              value={field.state.value}
              placeholder="Enter question"
              onChange={(e) => field.handleChange(e.target.value)}
              className={`question-input ${field.state.meta.errors?.length ? 'has-error' : ''}`}
            />

            {field.state.meta.errors.map((error: any, i: number) => (
              <div key={i} className="error question-error">
                {typeof error === "string" ? error : error?.message}
              </div>
            ))}
          </div>
        )}
      />

      <div className="question-field-grid">
        {/* Type */}
        <form.Field
          name={`questions[${index}].type`}
          children={(field: any) => (
            <div className="question-field-group">
              <label className="question-label" htmlFor={field.name}>Type</label>

              <select
                id={field.name}
                name={field.name}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                className="question-select"
              >
                <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                <option value="TEXT" disabled>Text (v2 - Coming soon)</option>
              </select>
            </div>
          )}
        />

        {/* Selection Mode */}
        <form.Field
          name={`questions[${index}].selectionMode`}
          children={(field: any) => (
            <div className="question-field-group">
              <label className="question-label" htmlFor={field.name}>Selection Mode</label>

              <select
                id={field.name}
                name={field.name}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                className="question-select"
              >
                <option value="SINGLE">Single</option>
                <option value="MULTIPLE" disabled> Multiple (v2 - Coming soon) </option>
              </select>
            </div>
          )}
        />
      </div>

      {/* Required Checkbox */}
      <form.Field
        name={`questions[${index}].isRequired`}
        children={(field: any) => (
          <div className="question-checkbox-group">
            <label className="question-checkbox-label">
              <input
                type="checkbox"
                checked={field.state.value}
                onChange={(e) => field.handleChange(e.target.checked)}
                className="question-checkbox"
              />
              Required
            </label>
          </div>
        )}
      />

      {/* Options (Fixed 4 options: A, B, C, D) */}
      <div className="question-options-section">
        <label className="question-options-label">Options</label>

        {[0, 1, 2, 3].map((optIndex) => {
          const optionLetter = String.fromCharCode(65 + optIndex);

          return (
            <form.Field
              key={optIndex}
              name={`questions[${index}].options[${optIndex}]`}
              children={(field: any) => (
                <div className="question-option-item">
                  <div className="question-option-row">
                    <span className="question-option-badge">
                      {optionLetter}
                    </span>

                    <input
                      id={field.name}
                      name={field.name}
                      type="text"
                      value={field.state.value}
                      placeholder={`Option ${optionLetter}`}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className={`question-input question-option-input ${
                        field.state.meta.errors?.length ? 'has-error' : ''
                      }`}
                    />
                  </div>
                  {field.state.meta.errors.map((error: any, i: number) => (
                    <div key={i} className="error question-error">
                      {typeof error === "string" ? error : error?.message}
                    </div>
                  ))}
                </div>
              )}
            />
          );
        })}
      </div>
    </div>
  );
}