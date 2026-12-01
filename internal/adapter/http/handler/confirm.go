package handler

import (
	"bytes"
	_ "embed"
	"html/template"
	"log/slog"
	"net/http"
	"unicode/utf8"

	"github.com/gorilla/mux"

	"github.com/SebastianUrdaneguiBisalaya/useshortly/internal/domain/analytics"
	"github.com/SebastianUrdaneguiBisalaya/useshortly/internal/domain/link"
)

//go:embed confirm.html
var confirmHTML string

var confirmTemplate = template.Must(template.New("confirm").Parse(confirmHTML))

// confirmView is what the confirm page shows: the form target and the Referer of the first visit,
// sent back with the form so the click keeps where it came from.
type confirmView struct {
	Action   string
	Referrer string
}

// confirmBodyLimit bounds a confirm request: it carries only the referrer, cut to maxReferrer.
const (
	confirmBodyLimit = 8 << 10
	maxReferrer      = 1024
)

// writeConfirm answers a visit to a link with a click limit with a page whose Continue button
// posts to /{code}/go. Mail scanners that pose as a browser fetch links with GET but rarely
// submit forms, so they no longer use up the link. Nothing is counted here.
func (h *LinkHandler) writeConfirm(w http.ResponseWriter, r *http.Request, l link.Link) {
	var buf bytes.Buffer
	if err := confirmTemplate.Execute(&buf, confirmView{Action: "/" + l.Code + "/go", Referrer: truncate(r.Referer(), maxReferrer)}); err != nil {
		slog.Error("confirm page does not render", "link_id", l.ID, "error", err)
		WriteError(w, r, err)
		return
	}
	w.Header().Set("X-Robots-Tag", "noindex")
	writeHTML(w, http.StatusOK, h.withFooter(r.Context(), buf.Bytes(), l))
}

// Continue counts the visit to a link with a click limit once the visitor confirms it on the
// confirm page, and answers 303 so the browser follows with a GET. Bots are sent on without
// counting, like in Redirect.
func (h *LinkHandler) Continue(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, confirmBodyLimit)
	if err := r.ParseForm(); err != nil {
		WriteAPIError(w, http.StatusBadRequest, "invalid_body", "the request body is not a valid form")
		return
	}
	domainID, err := h.domainID(r)
	if err != nil {
		WriteError(w, r, err)
		return
	}
	code := mux.Vars(r)["code"]
	if h.isBot(r) {
		h.redirectBot(w, r, domainID, code, http.StatusSeeOther)
		return
	}
	l, err := h.links.Confirm(r.Context(), domainID, code)
	if err != nil {
		h.writeLocked(w, r, l, err)
		return
	}
	if h.clicks != nil {
		// The Referer of this request is the confirm page itself; the form carries the first one.
		h.clicks.Record(analytics.Click{
			LinkID: l.ID, Referrer: truncate(r.PostForm.Get("referrer"), maxReferrer), UserAgent: r.UserAgent(), IP: clientIP(r, h.trustProxy),
		})
	}
	http.Redirect(w, r, l.OriginURL, http.StatusSeeOther)
}

// truncate cuts s to at most n bytes without splitting a UTF-8 character.
func truncate(s string, n int) string {
	if len(s) <= n {
		return s
	}
	for n > 0 && !utf8.RuneStart(s[n]) {
		n--
	}
	return s[:n]
}
