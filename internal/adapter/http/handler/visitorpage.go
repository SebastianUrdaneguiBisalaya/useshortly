package handler

import (
	"bytes"
	_ "embed"
	"html/template"
	"log/slog"
	"net/http"

	"github.com/SebastianUrdaneguiBisalaya/useshortly/internal/domain/link"
)

// The fixed pages a visitor of a short link can see, besides the unlock page (which an
// organization can replace, see unlockpage.go). Each is an html/template with the same look.
var (
	//go:embed confirm.html
	confirmHTML string
	//go:embed expired.html
	expiredHTML string
	//go:embed notfound.html
	notFoundHTML string

	confirmTemplate  = template.Must(template.New("confirm").Parse(confirmHTML))
	expiredTemplate  = template.Must(template.New("expired").Parse(expiredHTML))
	notFoundTemplate = template.Must(template.New("notfound").Parse(notFoundHTML))
)

// codeView is what the expired and not found pages can show: the code that was visited.
type codeView struct {
	Code string
}

// writeVisitorPage renders one of the fixed visitor pages. When l is a real link (it has an ID)
// the page ends with the footer saying whose link it is; an unknown code has no owner to name.
func (h *LinkHandler) writeVisitorPage(w http.ResponseWriter, r *http.Request, status int, t *template.Template, view any, l link.Link) {
	var buf bytes.Buffer
	if err := t.Execute(&buf, view); err != nil {
		slog.Error("visitor page does not render", "page", t.Name(), "link_id", l.ID, "error", err)
		WriteError(w, r, err)
		return
	}
	body := buf.Bytes()
	if l.ID != 0 {
		body = h.withFooter(r.Context(), body, l)
	}
	writeHTML(w, status, body)
}
