LOCAL EPISTOLARY CORPUS (LEC) — Brinton sample
================================================

OPEN IT
  Double-click index.html (or start.html) in any standard browser. No server,
  no network, no installation. Everything is plain HTML, CSS and JavaScript.

WHAT IS IN IT
  7 letters to Daniel G. Brinton, all from the Brinton papers, Kislak Center for
  Special Collections, Rare Books and Manuscripts, University of Pennsylvania:
    H. Hale, 13 May 1885 and 30 May 1885          (Box 2)
    A. Otto Stoll, 30 Dec 1885 (filed 1886)       (Box 4, Folder 310)
    F. Müller, 10 Feb 1886                        (Box 4, Folder 287)
    F. Müller, 4 Apr 1891                         (Box 4)
    Dorsey, 1 Oct 1892 (postscript 17 Oct)        (Box 2, Folder 115)
    J. W. Fewkes, Madrid, 16 Dec 1892             (Box 2, Folder 138)

FOLDERS
  index.html, start.html   search page (start.html just forwards to index.html)
  letters/                 one HTML file per letter (+ _template.html)
  assets/                  style.css, search and page scripts, index-data.js
  scans/Box_2, Box_4/      EMPTY. Scans are linked, not included.
  build_index.py           rebuilds assets/index-data.js (Python 3, standard library)

SCANS
  Each letter links its scans by relative path, e.g. scans/Box_4/IMG_3947.jpeg.
  If you put the JPEGs in those folders under those names, they appear on the
  letter page; if not, the page shows the expected path instead. No images are
  copied into the corpus.

FIELDS (the JSON block at the top of every letter file)
  id, title, date (ISO), date_display, place
  writer {name, sort, signed_as}, recipient, language, format
  repository, collection, box, folder
  images [{img, path, note}]      path is relative to the corpus root
  target_terms, target_forms      hits for polysynthesis, incorporation, Humboldt, etc.
  ancillary                       other findings relevant to the project
  notes                           editorial notes
  transcription_status            excerpt | partial | full
  credit, permissions_note

  transcription_status
    excerpt  only passages quoted in the archive entry
    partial  some pages or passages transcribed
    full     all pages of the letter transcribed
  Square brackets in the text are editorial. [?] = uncertain reading,
  […] = omitted text. <mark> highlights target-term hits.

ADDING A LETTER
  1. Copy letters/_template.html to letters/YYYY-MM-DD_writer_recipient.html
  2. Edit the JSON block and the text. Wrap everything that should be searchable
     in an element carrying the attribute data-search (the template shows how).
  3. Run:  python3 build_index.py
     (it warns about missing fields or invalid JSON)
  4. Reload index.html.

SEARCH
  Ignores case and accents (muller finds Müller). Several words: all must occur
  in the same letter. "Quoted phrases" are matched as phrases. Matches in
  titles/metadata rank above ancillary notes, which rank above body text.

CAVEATS
  - The English text of the Müller 1886 letter is a working translation and has
    not been checked against the archive file.
  - Shelfmark/call number, folder numbers for the Hale and Müller 1891 letters,
    and the Dorsey forenames are not yet recorded.
  - Excerpts follow the project's archive entries; check against the scans
    before quoting in print.
  - Kislak states no reuse policy for this material: cite precisely and describe
    the techniques used.
