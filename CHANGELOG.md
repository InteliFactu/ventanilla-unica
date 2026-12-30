# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Security

- TSA URLs on loopback, private, link-local or CGNAT addresses, local-only names
  and dotless hosts are refused, and TSA redirects are not followed: an
  AutoScript `tsaURL` comes from a sede page. The check also runs on the
  addresses the name resolves to, at connect time, so DNS rebinding is caught.

### Added

- `aeat datos-fiscales` reads the corporate-tax fiscal data of an entity for one
  ejercicio: what customers declared (347 and SII), subsidies, and its own 190
  and 390. `--out` saves the page.
- `aeat presentar200` files a zero-result modelo 200 of 2025, ordinary or
  rectifying, from its `.200` file. It plans without `--confirmar si`.
- `registradores notificaciones` lists the registries' notifications and
  communications at sede.registradores.org, acting as a subscriber account when
  the filing was made with one, and names the kind of each resolution without
  opening it. With `--out` it saves the documents already readable.
- `registradores comparecer` accepts one pending registry notification. It plans
  without `--confirmar si`. The acceptance itself has not run live yet.
- `dehu agregar-email` adds an address to the e-mails DEHU sends its notices to
  and `dehu verificar-email` confirms it with the code DEHU mails. Both plan
  without `--confirmar si`; the addition reads the contact back and names any
  earlier channel that is gone. Neither has run against DEHU yet.
- `dehu comunicaciones` lists the holder's DEHU communications (comunicaciones),
  which `dehu list` never showed: an AEAT embargo lift arrives as one. With
  `--out` it downloads each one's document. Reads only.
- `--p12 certificate.p12` (or `VENTANILLA_UNICA_P12`, passphrase in
  `VENTANILLA_UNICA_P12_PASSPHRASE`) reads an FNMT PKCS#12 bundle directly,
  opened in memory with the system's `openssl` (`-legacy` when OpenSSL 3 or
  later needs it), so the PEM conversion is no longer required.
- `aeat escrito` files a writing at the AEAT registry under a procedure's
  trámite (GZ285 for rectificación de autoliquidaciones) when there is no
  notification CSV, in the holder's own name or, with `--nif`, en representación
  de terceros. Without `--confirmar si` it only opens the trámite form;
  confirmed, it signs only when step 2 lists exactly the files and names the
  `--nif` as interesado.
- `aeat presentar-declaracion` files a 390 file through the model's Envío
  Fichero page, as holder or apoderado. Without `--confirmar si` it reads the
  file and stops at the signature dialog, reporting who signs for whom.
- `aeat presentar-autoliquidacion` files a 303 file (ordinary or rectificativa)
  through its holder's presentation form, as holder or apoderado. Without
  `--confirmar si` it validates and stops at the signature dialog, reporting
  result, forma de pago and who signs for whom. A positive result needs `--nrc`
  of a prior payment, verified in MisPagos; `aeat pagar-autoliquidacion` now
  accepts `--modelo 303` to obtain it.
- `inss contacto` reads the mobile and e-mail of Tu Seguridad Social "Tus
  datos", through the same PGIS/IPCE login as Importass, now shared as
  `loginToSeguridadSocialPortal`.
- `ses contacto` reads the e-mail and phones of Centro de Salud Online "Mis
  datos" (Servicio Extremeño de Salud); `ses.es` joins the administration hosts.
  The certificate login's redirect to the plain-HTTP home is not followed.
- `aeat pagar` pays an AEAT liquidación (modelo 002, 004, 008, 010, 031, 032,
  060, 061, 069) by debit to an account at a collaborating bank (write,
  `--confirmar si`) and returns the NRC, saving the receipt PDF with `--out`.
  The plan validates the payment with the AEAT up to its summary page, checks
  the bank against the adhered entities and, for the certificate's own NIF,
  refuses a justificante MisPagos already lists as paid.
- `aeat actividades` files a modelo 036 casilla 127 alta of economic activities
  carried on outside a fixed premises, with the tipo, sección, epígrafe and
  description of the AEAT activity finder; `--validar si` runs the AEAT
  validation without filing.
- `aeat clave-contacto --soporte` reads the mobile and e-mail registered in
  Cl@ve from the AEAT modification form, after the DNI support number check; the
  form is never sent.
- `tgss actividades` downloads the Importass informe de actividades de trabajo
  autónomo (activities, company and role per activity, RD 504/2022).
- `dgt domicilio` plans the DGT change of notification address (CDI): it reads
  the current address and lists the requests; `--confirmar si` is refused.
- `dgt vehiculos` lists the vehicles registered to the holder in Mi DGT.
- `aeat cotejo --csv --out [--nif]` saves the PDF behind an AEAT CSV (Cotejo de
  documentos) with the certificate session.
- `tgss autorizado-naf` reads which Sistema RED authorisation manages the
  holder's NAF (RETC0002) and the earlier ones, with their dates.
- `dehu quitar-email --email` removes one address from the DEHU notice e-mails
  (write, `--confirmar si`): the plan shows the addresses that would remain;
  confirmed, it sends the front's contact PUT, walks the Cl@ve re-authentication
  that applies it and reads the contact back. It refuses an address that is not
  listed and the last notice channel.
- `aeat apoderamientos --nif [--tipo otorgados|recibidos]` lists the holder's
  Registro de apoderamientos (ITTI-APOD), each row keyed by the column labels
  the page prints; it refuses another holder's page, an unknown page and a full
  first page, whose following pages it does not read yet.
- Rayuela (Educarex) password login and read-only children, inbox previews,
  timetable, absences and teachers commands, with optional child selection.

- `oargt datos-contacto` answers the OARGT sede's contact-data gate; the STA
  gate parser now reads sede.oargt.es buttons, which wrap their label in an
  extra span.
- `tea expedientes --nif` says whether the Tribunales Económico-Administrativos
  hold a case for the certificate holder, and refuses a list that has rows.
- `registradores nota` orders a company's nota informativa mercantil at
  sede.registradores.org (write, `--confirmar si`): the plan finds the company
  and says whether its accounts deposit is available; confirmed, it creates the
  order for card payment and prints the hosted checkout URL. It never pays.
- `registradores alta-abonado` plans the usuario abonado sign-up of the
  certificate's company at sede.registradores.org (write, `--confirmar si`): it
  reads the form, the sede data and the terms (saved under `--out`) and prints
  the exact fields and the prepaid-wallet conditions; confirmed (with
  `--captcha` and `VENTANILLA_UNICA_ABONADO_PASSWORD`) it posts the sign-up form
  only. `registradores cargar-cartera` plans the wallet load and, confirmed,
  opens the hosted card gateway session; neither enters card details or pays.
- `oargt liquidaciones` says whether the holder has OARGT liquidations, own or
  as representative, and stops at the contact-data gate.
- `caceres datos-personales` and `junta datos-personales` read the contact ways
  the STA sede holds, whether it shows them as confirmed, and the identity and
  addresses when shown; `caceres padron` reads the holder's padrón entry and the
  people registered at the same address, or `registered: false`.
- `caceres instancia` plans an "Instancia general" at the Cáceres sede: the PDFs
  checked, the Relec form opened and each PDF mapped to its row, with the
  required rows left empty named. `--confirmar si` refuses until the submission
  is captured. `caceres procedimiento` now decodes the `\uXXXX` escapes in row
  names and descriptions.
- `reg` portal, the Registro Electrónico General (REG, formerly REC) of the AGE:
  `reg registros`, `reg registro --uuid [--out]` (detail, SIR trace and every
  document, the signed justificante included) and `reg organismos --buscar`
  read; `reg presentar` files a writ with PDFs to any DIR3 unit behind
  `--confirmar si`, the first sede flow signed through `signAutoScript` (the
  page's own `AutoScript.sign(xmlSummary, "SHA512withRSA", "XAdES Detached")`).
  The API answers 400 to a multi-tag `Accept-Language`, so its calls send one.
- XAdES cosignatures and countersignatures: `cosignXadesSignature` adds a second
  enveloped signature, or a new enveloping one under an `AFIRMA` root, and
  `countersignXadesSignature` adds a xades:CounterSignature over each
  signature's SignatureValue, beside any timestamp. `signAutoScript` routes
  XAdES `coSign`/`counterSign` to them and a PAdES `coSign` to one more
  signature; PAdES countersignatures and FacturaE multisignatures are refused,
  as in AutoFirma. Every signature verifies in xmlsec1, also on AutoFirma's own
  signatures, and the structure matches AutoFirma's CLI output.
- PDF document timestamps (/DocTimeStamp, ETSI.RFC3161):
  `firmar pdf --tsa url --sello documento|ambos` and AutoScript `tsType` 2 and 3
  stamp the document before signing it, in AutoFirma's order. The token was
  checked against freetsa.org with `openssl ts -verify` over the byte range.
- CAdES cosignatures and countersignatures: `cosignCadesSignedData` adds a
  signer over the same content (implicit or detached), and
  `countersignCadesSignedData` countersigns every signer's signature value.
  `signAutoScript` takes `operation: 'cosign' | 'countersign'` with the existing
  `signature`, as AutoScript's `coSign` and `counterSign` do. Checked with
  `openssl cms -verify` (RSA and EC signers) and compared with AutoFirma's CLI
  `cosign` and `countersign` output.
- XAdES-T: `timestampXadesSignature` stamps the inclusive C14N of
  ds:SignatureValue and appends AutoFirma's UnsignedProperties layout;
  `firmar xml --tsa <url>` and `signAutoScript` (`tsaURL` with XAdES and
  FacturaE) use it. Checked against freetsa.org: xmlsec1 still verifies and
  `openssl ts -verify` accepts the token.
- RFC 3161 signature timestamps: `timestampSignedData` turns a CMS into CAdES-T,
  `signPdfTimestamped` and `firmar pdf --tsa <url>` sign PAdES-B-T, and
  `signAutoScript` honours `tsaURL`, `tsaPolicy` and `tsaHashAlgorithm` (SHA-512
  by default, as AutoFirma) for CAdES and PAdES. The reply must echo the imprint
  and nonce; the TSA's own signature is left to the verifier. Checked against
  freetsa.org with `openssl ts -verify`.
- `firmar pdf` and `signPdf` place the signature: `--pagina` (negative from the
  end), `--posicion llx,lly,urx,ury`, `--texto` (AutoFirma `layer2Text`
  placeholders `$$SUBJECTCN$$`, `$$SIGNDATE=dd/MM/yyyy$$`, `$$REASON$$`,
  `$$LOCATION$$`, `$$CONTACT$$`), `--campo` to fill an existing empty signature
  field, `--lugar` and `--contacto` (/ContactInfo). `signPdf` also takes
  `subFilter: 'adbe.pkcs7.detached'`, and `signAutoScript` honours the matching
  AutoFirma parameters (`signaturePage`, `signaturePositionOnPage*`,
  `layer2Text`, `signatureField`, `signerContact`, `signatureSubFilter`).
- CAdES, PAdES and XAdES sign with EC certificates (ecdsa-with-SHA* in CMS,
  `ecdsa-sha*` with r||s values in XML-DSig, no KeyValue, as AutoFirma does);
  `signAutoScript` no longer refuses an EC certificate outside `NONE`.
- `signAutoScript(identity, request)` signs what a sede page hands
  `AutoScript.sign(data, algorithm, format, extraParams)` the way AutoFirma
  does: NONE, CAdES (explicit by default, implicit under the AGE policy below 1
  MB), XAdES (enveloping by default, "Detached" as internally detached),
  FacturaE and PAdES, reading `expPolicy`, `policyIdentifier`, `mode`,
  `signerClaimedRoles`, `referencesDigestMethod`, the KeyInfo switches,
  `signReason` and `signatureProductionCity`, and refusing what it does not
  implement. It returns the base64 signature and certificate.
- `signPdf` takes `digest` and a PAdES-EPES `policy`.
- `buildCadesSignedData` (formerly `buildAttachedSignedData`) takes
  `mode: 'explicit'` to leave the content out.
- `firmar xml --modo internally-detached` writes AutoFirma's "XAdES Detached":
  an `AFIRMA` root holding the content in a `CONTENT` node (base64 for non-XML)
  with the signature as its sibling. `--modo detached` keeps meaning a signature
  over an external file.
- `firmar xml --politica age` signs XAdES-EPES under the AGE policy v1.9 with
  its SPURI, as AutoFirma does on `expPolicy=FirmaAGE`; `SignaturePolicy` gains
  `qualifier`.
- `firmar xml --politica facturae` emits AutoFirma's Facturae profile, matched
  against a signature FACe accepted: the `emisor` SignerRole, the
  enveloped-signature transform alone, the RSA key value, SHA-512 references and
  CertDigest, and the text/xml ObjectIdentifier. `signXml` gains `signerRoles`,
  `contentC14nTransform` and `objectIdentifier`.
- Signing digests are selectable: `signXml` takes `signatureDigest` and
  `referencesDigest` (SHA-1, SHA-256, SHA-384 or SHA-512; the CertDigest follows
  the references, as in AutoFirma), and attached CAdES takes `digest` and an
  optional CAdES-EPES `policy` (`agePolicyCms`, the AGE policy v1.9).
- Attached CAdES signatures carry signingTime, which CAdES-B-B requires.
- AutoScript `NONE` signing reads any `SHA<n>with<RSA|ECDSA>` and signs ECDSA
  with an EC key, refusing an algorithm whose key family is not the
  certificate's.
- `tgss datos-personales` reads Importass "Tus datos personales" (identity,
  phones, e-mail, domicile) after a certificate login to the WebSphere portal.
- `tgss contacto` (write) changes the mobile, e-mail and landline there, and
  `tgss domicilio` plans a domicile change (plan only).

### Changed

- `ventanilla-unica <portal> <action> --help` says what to write in each option:
  its format, the values it takes, its default and where an identifier comes
  from.
- Every command declares its required options. The help writes them bare and the
  optional ones in brackets, `ventanilla-unica <portal> --help` lists one portal
  and `ventanilla-unica <portal> <action> --help` explains one command, and a
  missing required option fails before any request with a pointer to that help.
  Nine more commands take `--nif` from the certificate: `aeat pagar`,
  `aeat cita`, `aeat modelo190`, `aeat declaraciones`, `tgss aplazamiento`,
  `rolece estado`, `rolece solicitud`, `dgt contacto` and `dgt domicilio`. The
  README documents the 13 commands it lacked.
- `--nif` is optional on the 18 commands that required it (the AEAT reads and
  acts, `tgss deuda`, `tgss corriente`, `tea expedientes`, `dgt datos`): it
  defaults to the NIF the certificate acts for, the entity's on a
  representative's certificate. The help marks it `[--nif]`, and the README
  gains a "Pending notifications" section listing the read command of every
  sede.
- `signAutoScript` is asynchronous (it may call a TSA) and takes an optional
  `post` to reach it.
- XAdES now matches what AutoFirma 1.9 writes for the same input (compared
  element by element with its command line on a synthetic certificate):
  enveloped references add the XPath filter
  `not(ancestor-or-self::ds:Signature)`, enveloping references are typed
  `ds:Object` and go through C14N with the Object carrying its MimeType, and
  DataObjectFormat carries an empty Description, the text/xml OID for XML
  content, and Encoding. A policy without description writes an empty
  Description. ROLECE, the STA registry and Relec flows sign this shape too.
- The PAdES `/Contents` reserve is 27000 bytes, as AutoFirma's.
- `signPkcs1Sha256` is replaced by `signData(identity, data, digest)`.

### Fixed

- The Seguridad Social readers enter again, up to three times, when its identity
  provider answers the login with an HTTP 400, which it does at random.
- `junta notificaciones` and `caceres notificaciones` list a notification the
  sede repeats only once, and count it once as pending also when the holder has
  it both as interested party and as representative.
- `aeat baja` and `aeat actividades` refuse a `--calidad` the 036 does not offer
  before any request, as `aeat domicilio` does.
- `aeat domicilio` and `carpeta activar-avisos` declare every option they cannot
  run without: `--numero`, `--lugar`, `--firmado` and `--calidad` in the first,
  `--primer-aviso` and `--segundo-aviso` in the second. The help showed them in
  brackets.
- `aeat modelo190` refuses a CSV amount whose dots do not group the thousands,
  such as `1.5,00`, instead of reading it as 15,00.
- `aeat presentar-autoliquidacion`, `aeat presentar-declaracion` and the forms
  of the 111, 200 and 232 reported the declaration as filed whatever the AEAT
  answered to the send, an HTTP 500 included. Now only a justificante number, a
  CSV, the receipt PDF or the success message counts as filed; anything else
  ends in an error that says the declaration may or may not be filed and where
  to check it. Once filed, a receipt that cannot be downloaded or saved is
  reported as `saveError` next to the receipt instead of failing the command,
  `--out` is checked before the send, and a second filing of the same period no
  longer replaces the first one's answers.
- `aeat aportar`, `escrito`, `baja-informativa`, `solicitar-aplazamiento` and
  the bulk informative returns follow the same rule. A 200 page with an alert,
  or without a registry number or CSV, was reported as filed; it is now an error
  that names what to check, and `--out` keeps the page. A justificante that
  fails to download no longer hides the CSV.
- Any failure after "Aceptar envío" on a 036 (`aeat domicilio`, `actividades`,
  `baja`) says the 036 may be filed; it used to say the presentation did not
  complete. An answer to "Validar declaración" or "Firmar y Enviar" without the
  "no errors" code stops the command instead of counting as valid.
- Certificates and reports of the AEAT, TGSS and SEPE and the padrón certificate
  never replace an earlier file in `--out` (the new one gets `-2`) and are
  readable only by their owner.
- `dgsfp reclamacion`, `reg presentar`, `junta presentar`, `junta aportar`,
  `caceres aportar`, `caceres tramite`, `junta alta-terceros` and
  `junta carpeta-completar` say that the filing may or may not be registered,
  and which command lists it, when the last answer is lost or proves nothing.
  When a download or a save fails after the filing, the registry number and the
  CSV are still returned, with `saveError`.
- An error page, an expired session or a list cut short is no longer read as
  "nothing there" by `junta deudas` and the other Carpeta Ciudadana lists,
  `dehu list`, `dehu comunicaciones`, `dehu documentos`, `oargt recibos`, the
  `junta` and `caceres` lists of expedientes, notifications and registry
  entries, `aeat pagos` and `tgss deuda`: the command fails and says so.
  `aeat pagos` also lists the payments without a receipt link, and the DEHU
  lists count the items they could not read as `skipped`.
- `aeat comparecer`, `tgss deuda` and `tgss corriente` refuse a `--nif` other
  than the certificate's holder before any request. They used to answer with the
  holder's notifications, debt or certificate, labelled as the other NIF.
- `aeat modelo190` refuses a CSV that is not UTF-8, a name with a letter the BOE
  file does not have, a row with more or fewer values than the header, and an
  unknown, repeated or missing column. It used to blank the letters and write
  shifted or zero amounts.
- `junta carpeta-comparecer` says that the notification is accepted, and how to
  get its PDF, when a step after the acceptance fails.
- `registradores alta-abonado` reports the sign-up as executed only when the
  sede then lists the company as abonado. An HTTP error or the form coming back
  used to count as a sign-up.
- The PDFs and evidence files of these commands no longer replace one of the
  same name: the new file gets `-2`, `-3`...
- `aeat comparecer` reports the comparecencia only when the answer prints a date
  of notification or the CSV of the acuse, and `aeat aceptar-apoderamiento` the
  acceptance only when the received list then shows the power as confirmed. A
  holder with ten powers no longer gets an error after a real acceptance.
- `dehu comparecer` reports `accepted: "unknown"`, with what to check, when the
  acceptance was sent and its answer was lost or was a server error. It used to
  say `accepted: false`.
- A sede that stalls in the middle of an answer no longer kills the process: the
  request rejects like any other timeout, and neither error prints the query
  string of the URL.
- `caceres padron` certificates post the hidden fields of the page's own form,
  decoded, instead of every hidden input on the page.
- `rayuela faltas` and `rayuela conductas` read every term. The portal opens
  both on the term in progress, so on its first day they came back empty;
  `faltas` now also lists justified absences.
- `rayuela comportamiento` and `rayuela notas-clase` return `Negativo` or
  `Positivo` for the marks the portal shows only as an icon, which came back
  empty.
- ROLECE: the login check looked for `logout.action`, which the private home
  replaced with `/rolece/logout` in December 2026, so every `rolece` command
  reported "the Cl@ve login did not open a session" after a successful login.
- `README.es.md` lists the 34 commands it lacked, and the registry test checks
  both READMEs.
- `aeat cita` without `--confirmar si` stops after the offer list instead of
  preselecting the slot, which the AEAT held as "Cita pendiente de confirmar"
  and hid from later searches; a confirmed run checks `--out` and the contact
  details before any portal request.
- Every 036 filing (`aeat domicilio`, `aeat baja`, `aeat actividades`) echoes
  `onPresenvali` as the page does, desktop-level with the payload in an array;
  the old echo to `ventanaPrincipal` answered "error inesperado" after the 036
  had already been registered at "Aceptar envío", which invited a retry that
  files a second 036.
- `justicia documentos --out` no longer stops at a document the visor refuses
  (an accessible-marked piece with an empty barcode, as in ETJ 153/2026): the
  refusal or failed download is kept as that document's `error`, the later
  documents are still saved, and the result lists every document.
- An enveloped XAdES over an XML that already carried a signature had a wrong
  reference digest: the XPath filter `not(ancestor-or-self::ds:Signature)` drops
  every signature, and only our own was left out.
- `firmar pdf` refuses a PDF certified with no changes allowed (DocMDP P=1),
  which a new signature would invalidate; it used to sign it silently.
- The cookie jar now honours deletions (`Expires` in the past, `Max-Age=0`).
  WebSphere Portal clears `com.ibm.portal.SUA_WPReqURL` that way, and replaying
  the stale value made every Importass `myportal` page redirect to itself.
- `dehu comparecer` with several `--id`: the appearance relay of the first
  notification spends the listing bearer, so the second one got "no Cl@ve form
  in the appearance-login-form answer" and the error hid the first acceptance.
  Each later notification now logs in anew, and a failed one is reported as an
  outcome with its `error` instead of ending the run.
- `junta presentar` and `junta aportar`: a justificante download that fails
  after the entry is registered is now a note next to the registry number and
  CSV instead of an error that hid them.
- `dehu comparecer`: a failed re-login before a later notification is now that
  notification's `error` instead of aborting the run, and a download that fails
  after DEHU accepted keeps `accepted: true` and reports `downloadError`, since
  the deadlines already run.
- 036 events are sent as ASCII-escaped JSON: the `zkau` decodes the body as
  Latin-1, so an accented value ("Disolución y liquidación", "Cáceres") arrived
  longer than typed and the form answered Error LNGINC.
- `tgss deuda`: an ERROR message ("NO SE HA ENCONTRADO DEUDA...") is a refusal
  even when Prosa keeps the request's `DOCDocumento` in the audit block; it used
  to be taken for an issued report and end in `no PDF returned (status 500)`.
- `cirbe informe` keeps a registered request when the list it reads afterwards
  fails, and says the request may be registered when the answer to the submit is
  lost or does not confirm it.
- `aeat actividades` and `aeat baja` report an impossible date (31/02) or a NIF
  with a wrong control character in the plan, before any request.
- `aeat certificado-censal` refuses a `--nif` that is not the certificate's
  holder; it used to sign the request with whatever NIF it was given.
- The help of the TGSS reports and certificates, `sepe certificado` and
  `aeat certificado-censal` said "Reads only."; it now says that they emit a
  document and may count against a daily limit.
- `dehu comparecer` and `dehu documentos` point to `aeat comparecer` when DEHU
  does not serve the act of an AEAT notification, and `aeat deudas` names a
  notification pending at the AEAT as a possible cause of an unexpected page.
- `justicia expedientes` and `justicia documentos` refuse an error page instead
  of listing nothing, and a page that is not a PDF is no longer saved as one.
- `caceres datos-contacto` and `oargt datos-contacto` plan what the sede's page
  offers: when it already holds contact data, the plan says that `--correo` and
  `--telefono` are not saved. A failed certificate login is an error, no longer
  "nothing to confirm", and a page without a known button is refused before
  anything is sent.
- `aeat comparecer` sends a holder name with accents in the encoding the AEAT
  page declares, and the ZK forms (232, 200, autoliquidaciones) get them
  ASCII-escaped.
- `aeat declaraciones` and `aeat informativas` refuse an answer without the
  results list instead of reporting that nothing was filed.
- `aeat deudas` keeps the debts already read when the SRAF agreements cannot be
  read, and says so in `agreementsNote`; an error page is no longer an empty
  list of agreements.
- `calendario fiscal` refuses a `--periodo` the year does not have and lists the
  ones it has.
- `dehu comunicaciones` checks `--nif` against the holder of the session, also
  when it downloads.
- `rayuela responder`: when the answer to the send is lost, the error says the
  reply may have been sent and to check the sent box.
- `dgt sanciones` and `dgt vehiculos` refuse a detail page without its fields,
  and `dgt vehiculos` a "Mis vehículos" page without its table.
- `firmar pdf --out` refuses an existing file, so it can no longer replace the
  original through a link, and the result says a stamp drawn by `--texto` or
  `--posicion` is visible.
- `firmar xml --tsa` stamps the new signature when the document already carried
  one, instead of the older one.
- `firmar xml` and AutoScript refuse a second signature on a Facturae invoice,
  and `firmar xml` any enveloped signature that would break an existing one.
- `ine asignar` reports a survey as assigned only with IRIA's confirmation; a
  refusal fails with its message and any other answer as unknown.
- `ine encuestas` refuses a page that is neither the survey list nor a survey.
- `junta presentar` files for the entity when the certificate represents one,
  and the plan names it.
- `registradores comparecer` says that the notification may have been accepted
  when the answer to the acceptance is lost, and that the acceptance was sent
  when the listing after it cannot be read.
- `rolece solicitud` saves the signed document before it files, says that the
  application may be filed when the answer is lost, and names its files with the
  time, so a second run on the same day saves its own.
- `dehu quitar-email`, `dehu agregar-email`, `tgss contacto`, `dgt contacto` and
  `nic correo` say that the change was sent when the check after it fails.
  `dehu quitar-email` also names any other notice channel the change lost
  (`lost`), and `nic correo` no longer reads "no ha sido realizada con éxito" as
  a success.
- `aeat comparecer` keeps an apostrophe in the signer's name instead of cutting
  the name there.
- `aeat cita` and `aeat modelo190` declare `--nif` as required; they load no
  certificate to take it from.
- HTML entities of every Latin-1 letter and symbol (`&ccedil;`, `&atilde;`,
  `&agrave;`, `&deg;`) are decoded, so names that carry them are read and posted
  as written.
- `firmar pdf` reports `visible` by what it drew: a position or a text alone
  counts, and a field without area does not.
- `firmar pdf --campo` finds a field however the PDF encodes its name (octal
  escapes, PDFDocEncoding, UTF-16, lower-case hexadecimal).
- PDFs whose `/DecodeParms` is an array are read with their predictor.
- The signer's name keeps a comma as it is written, without a backslash.
- AutoScript cosign and countersign on CAdES and XAdES refuse `tsaURL` instead
  of leaving the timestamp out without saying so.
- `aeat domicilio`, `aeat baja` and `aeat actividades` save the filed 036 with
  `--out`; a failed download is reported beside the receipt.
- `caceres certificado-padron --confirmar si` requires `--out` before it asks
  for the certificate, and a failed save no longer hides that it was issued.
- The contact-data gate of an STA sede names the command that answers it.
- `carpeta registros` and `junta carpeta-expedientes` count their default range
  back from `--hasta` when only that is given.
- Junta date ranges refuse an impossible date or an inverted range instead of
  answering an empty list, and `dgsfp` refuses an impossible `--fecha-sac`.
- `junta aportar` keeps each description with its document when one is blank.
- `junta carpeta-completar` declares `--comunidad`, `--provincia` and
  `--municipio` as required.
- `registradores` reports no wallet only on the sede's `E0013`; any other
  failure is an error. A failed nota order says an unpaid order may already
  exist.
- `dehu verificar-email` says the code was accepted when the contact cannot be
  read back.
- The 2026 calendar gives 2 November as the last direct-debit day of modelo 102.
- `tgss aplazamiento` and `tgss adjuntar` say in their help that they only plan.

### Added

- `calendario fiscal --ejercicio 2027` answers the fourth quarter of 2026 for
  modelos 303, 130, 111 and 115; `cobertura` says what a partly verified year
  covers.
- `aeat contacto --nif <NIF>`: reads the avisos channels (mobile, e-mail, state)
  from `TOAG-JDIT/Detalle` and the domicilio fiscal and de notificación from
  `BUGC-JDIT/MdcAcceso`, refusing pages that do not name the holder.
- `dehu contacto`: reads the DEHU avisos contact from `v1/contact/<base64 NIF>`
  (the plain NIF answers 403), with each e-mail's confirmation flag.
- `carpeta avisos`, `carpeta email --email e` and
  `carpeta confirmar-email --enlace <url>`: the state Carpeta Ciudadana over
  plain HTTP, logging in by OIDC with PKCE through Keycloak and the Cl@ve
  certificate IdP (every relay hop sends its `Origin`, without which
  `ResponseRedirect` answers empty), then reading the alert settings, storing
  the alert e-mail (the Carpeta mails a verification link) and opening that
  link. Both writes are plan-only without `--confirmar si`.

- `caceres aportar --referencia 2099/00000001N --documentos a.pdf,b.pdf --tipos DECL,ALTER --descripciones 'd1|d2' [--informacion t] [--correo m] [--telefono t]`:
  contributes documents at the Ayuntamiento de Cáceres sede through its old
  Relec form ("Aportación de documentación"), as representative of the entity
  the certificate represents, over plain HTTP: `frame.jsp` and
  `Relec/TramitaForm`, the type list from `ApordocAjaxLoader?getTypes=0`
  (unknown codes are refused), then per document `FileUploader`,
  `AutofirmaDownload10`, a local PAdES signature and `AutofirmaUpload10`; then
  `TramitaSign`, the form XML from `FileUploaderApplet` signed XAdES-BES
  enveloped and uploaded back, and `TramitaJustif`. The plan names the holder,
  the represented entity, the contact and each document with its type dboid and
  SHA-256; it also trial-signs each PDF locally. The result's CSV, justificante
  link and server time are parsed, and `--out` saves the justificante PDF and an
  `aportacion-<CSV>.json` receipt. Plan only without `--confirmar si`; the
  confirmed path was verified in a live filing with four PDF attachments. The
  sede accepted the XAdES form signature and the PAdES documents. The registry
  number appears on the justificante.
- `caceres datos-contacto --correo m [--telefono t]`: answers the Cáceres sede's
  contact-data gate, which blocked commands for a certificate without a prior
  login. It presses the gate's own confirming buttons in turn (`PERSCONTACT_ADD`
  with the data, then `PERSCONTACT_YES`, then the identification "SÍ"/"Aceptar";
  never "NO" or "Modificar") and checks the session then opens. Plan only
  without `--confirmar si`.
- `junta aportar --expediente 2099/00002D --documentos a.pdf [--descripciones 'd1|d2'] [--informacion t]`:
  contributes documents to an open expediente through the Junta's "Aporte
  documentación" procedure (6269000000810119707984), registered as documentación
  complementaria to the unit handling the file. The expediente is looked up
  among the party's open ones (`/people/info/expedientes`) and sent as
  `apordoc.expId`. With a representative certificate (first `represented` entry
  `onlyagent`) the entity is the `subject` and the holder the `representedBy`
  agent, the parties the sede's own form sends (captured 2026-10-09). Plan only
  without `--confirmar si`. A live filing returned a registry receipt.
- `nic correo --identificador H-ESNIC-F5 --email m`: asks Red.es (nic.es) to
  change an ES-NIC contact's email, signed with the certificate as implicit
  CAdES over the form's token (what @firma's `AutoScript.sign` returns). Without
  `--confirmar si` it only reads the form and checks the contact is a natural
  person. `nic.es` joins the hosts the certificate may be presented to.
- `dehu comparecer --id a,b [--out d]`: appears at pending DEHU notifications.
  The exchange was captured from one browser acceptance on 2026-10-07: GET
  `get_legal_text/1/es`, GET
  `notifications/<ref>/appearance-login-form/aceptar/<id>`, a second Cl@ve relay
  (it skips the IdP chooser inside the same Cl@ve session) whose
  `appearance-login-check` hands back a fresh bearer, then POST
  `notifications/<ref>/voucher` `{"operation":"aceptar"}` with that bearer.
  Without `--confirmar si` it only reports which identifiers are pending.

- `aeat expedientes`: reads the represented holder's Mis Expedientes list and
  each detail page for status, period, dates and listed acts. It does not open
  act links or cover separate TEA tribunal proceedings.

- `aeat baja`: files a modelo 036 baja en el censo (casillas 150-152) of a legal
  entity or ESPJ, with the sucesores of page 13
  (`--sucesores 'NIF;Nombre;%;cuota|...'`). Plan mode is offline; `--validar si`
  fills the 036 and presses "Validar declaración" at the AEAT, filing nothing;
  only `--confirmar si` signs and files it. The baja takes the entity out of the
  ROI too: the AEAT refuses casilla 150 with 130 (error 10655). Datebox values
  go as ZK's own client sends them (`jq.d2j` UTC parts with `z$dateKeys`).

- `tgss ccc`: lists the holder's códigos de cuenta de cotización with their
  situation (alta or baja, and since when), type and RED authorisation, from the
  Sistema RED consulta de autorizados (RETC0001), which a company certificate
  opens directly on that list.

- `aeat informativa`: presents an informative return file in the BOE design
  (190, 347, 180...) through TGVI Online. It acts for the file's declarant,
  switching the session to "en representación de" when the certificate holder
  differs, and validates every record at the AEAT (`InicializarEnvio`,
  `EnviarDatos`, `RecuperarErrores`), listing the failures by NIF; that opens an
  envío but presents nothing. Confirmed, it refuses any failing record, because
  the signature window would otherwise register only the valid ones, checks the
  type 1 record the window shows against the file, and presents with the firma
  básica (`PresentarEnvio`), saving the justificante by CSV.

- `aeat modelo190`: builds the BOE file of a modelo 190 (2025 design, claves A
  and L) from a perceptor CSV, offline; byte-identical to the file the AEAT
  accepted in a live validation.

- `aeat aportar`: files documents (alegaciones, a reply to a requerimiento) at
  the AEAT registry against the CSV of the notification they answer
  (`REGD-JDIT/FGCSV`), as interesado or as the interesado's representative with
  a power on record. Plan only without `--confirmar si` (the form the CSV
  resolves to is opened and its procedure and parties printed; nothing is
  uploaded); confirmed, it uploads each PDF (`EECA-FICH/UploadSv`), attaches it
  with its document type, checks the "Firma y envío" screen lists exactly those
  files, and registers the filing with the firma básica. The filing counts as
  presented that day.

- `junta carpeta-comparecer`: accepts a pending notification in the Junta de
  Extremadura Carpeta Ciudadana (sede.gobex.es). Accepting counts as notified
  that day and starts the act's legal deadlines; the sede signs the acuse
  itself, so no AutoFirma is involved. Plan only without `--confirmar si`; an
  already accepted notification is never accepted again, only downloaded with
  `--out`.

- `junta carpeta-descargar`: downloads the PDF of an already accepted Carpeta
  Ciudadana notification (and the acuse when the sede serves it as a PDF),
  walking the grid's pages to find it; refuses a pending one.

- `dgsfp reclamacion`: files a complaint (queja o reclamación, procedure TEL43)
  at the Dirección General de Seguros y Fondos de Pensiones sede
  (sededgsfp.gob.es) in the holder's own name. It logs in with the certificate
  through Cl@ve, rebuilds the form values from the published schema, uploads the
  PDFs (escrito, proof of the prior complaint to the entity's customer service,
  policy terms, other documents), signs the request document locally as PAdES
  and calls `registrarPresentacionTelematica`; with `--out` it saves the
  justificante and the signed request. Plan only without `--confirmar si`, where
  `--out` saves the unsigned request document for review.

- `junta presentar`: files a writ with PDF attachments in the Junta de
  Extremadura's Registro Electrónico General (tramites.juntaex.es) in the
  holder's own name. It drives the STA registry SPA's JSON API (`/sta/api/v1`):
  draft, multipart uploads, the `sign` save, the AutoFirma exchange
  (`AutofirmaDownload`/`AutofirmaUpload`) signed locally as XAdES, and the
  submission; with `--out` it saves the justificante. Plan only without
  `--confirmar si`.
- `junta justificante`: saves the justificante PDF of a registry entry by its
  CSV.
- The HTTP client accepts a binary request body.

- `aeat certificado-corriente`: emits the "certificado de estar al corriente de
  obligaciones tributarias" (procedure G304) for public-sector contracts, grants
  or a generic purpose (`--finalidad`), downloads the PDF and reports whether it
  came out POSITIVO or NEGATIVO (`positive`). It shares the EMCE-JDIT request
  flow with `aeat certificado-censal`.

## [0.3.0] - 2026-09-26

### Added

- `junta carpeta-expedientes|carpeta-notificaciones|documentos|representados`:
  the rest of the Junta de Extremadura's Carpeta Ciudadana. The sede limits an
  expedientes search to 30 days, so `carpeta-expedientes` sweeps
  `--desde`..`--hasta` (default the last 365 days) one window at a time.
  Notifications are listed, never opened.

### Fixed

- Carpeta Ciudadana requests wait up to 180 s: the sede takes 50 to 70 s on some
  result pages, past the client's 60 s default.

## [0.2.0] - 2026-09-26

### Added

- `junta expedientes|notificaciones|registros` and
  `caceres expedientes|notificaciones|registros`: the Junta de Extremadura's
  sede asociada and the Ayuntamiento de Cáceres, both T-Systems STA sedes with a
  direct certificate login. Notifications are listed, never opened. A holder the
  sede asks to confirm contact data first gets an error instead of a write.
- The FNMT server root ("AC RAIZ FNMT-RCM SERVIDORES SEGUROS") is trusted
  alongside Node's roots, which lack it; `tramites.juntaex.es` chains to it.
- `junta deudas|tasas|pagos`: the Junta de Extremadura's Carpeta Ciudadana at
  `sede.gobex.es`, reached through Cl@ve with the certificate. Searches post no
  button but the search one, so no certificate is ever issued; `pagos` also
  returns the "Incidencias del tercero" grid (set-offs, garnishments). A search
  the sede answers with a server error is reported as such.

## [0.1.2] - 2026-09-26

### Security

- Every request, not only a redirect, must go to an administration host. The
  Cl@ve and SAML relays take their next URL from a form in the previous
  response, so a tampered page could otherwise receive the client certificate.
- PDF structural streams inflate to at most 64 MiB, and an xref stream whose
  `/W` widths or `/Index` counts do not fit its data is refused.
- TGSS report file names built from `--nif` cannot leave `--out`.

## [0.1.1] - 2026-09-26

### Fixed

- The `bin` path is written without a leading `./`, which `npm publish` rewrote
  with a warning on 0.1.0. First release published from GitHub Actions through
  npm trusted publishing, with provenance.

## [0.1.0] - 2026-09-26

### Security

- Cookies whose `Domain` is a public suffix (`es`, `gob.es`...) or not a parent
  of the host that set them are dropped.
- A redirect to another host outside the administrations is refused, so the
  client certificate is never presented to it.
- Response bodies and undeclared decompression are capped at 64 MiB.
- DEHU document file names are sanitised, and nothing is written outside
  `--out`.

### Changed

- Renamed from `sedes` to `ventanilla-unica` before the first release: the
  package, the binary, the repository (`InteliFactu/ventanilla-unica`) and the
  environment variables (`VENTANILLA_UNICA_CERT`, `VENTANILLA_UNICA_KEY`,
  `VENTANILLA_UNICA_KEY_PASSPHRASE`).

### Fixed

- Bodies that read as text (JSON, HTML) are no longer fed to `inflateRawSync`,
  which accepted OARGT's pretty-printed JSON as a deflate stream and returned
  one garbage byte.

### Added

- Write layer: every command declares its effect (read, emit, sign, write);
  write commands run their read-only preparation and print a plan unless
  `--confirmar si` is given, and refuse before the act when the plan's reads do
  not match.
- `aeat comparecer`, `aeat carta-pago` (modelo 010) and `aeat domicilio` (modelo
  036, legal entities).
- `tgss aplazamiento` and `tgss adjuntar`, plan mode only until the signing
  exchange is captured; the TGSS "firma optimizada" (PKCS#1 of the
  server-prepared data) is implemented and tested.
- `firmar pdf`: PAdES-B-B signatures by incremental update, classic and stream
  xrefs, optional visible stamp.
- `firmar xml`: XAdES-BES/EPES (enveloped, enveloping, detached) on a strict XML
  parser and Canonical XML 1.0 (inclusive and exclusive).
- `cirbe informe` and `cirbe estado`: the Banco de España risk report.
- `validar nif` and `calendario fiscal`, offline, without a certificate.
- Certificate-bearing HTTPS client with cookie jar, redirect handling,
  ISO-8859-15 decoding and inflation of bodies compressed without a header.
- HTML form parsing and the Cl@ve auto-submit relay walker.
- CLI skeleton: `ventanilla-unica <portal> <action> [--cert] [--key] [--out]`,
  JSON on stdout, usage on `--help`.
- `aeat deudas`: pending debts, their detail and deferral agreements at the
  Agencia Tributaria.
- `tgss deuda`: the "informe de deuda exigible" at the Seguridad Social.
- `dehu list`: pending and realized notifications at DEHU, without opening any.
- `oargt recibos`: receipts in voluntary and enforced collection at OARGT
  Caceres.
- `aeat pagos`: every payment made at the Agencia Tributaria (MisPagos) with its
  full NRC, and the receipt PDFs with `--out`.
- `aeat declaraciones`: declarations filed for one modelo and ejercicio
  (SCEJ-MANT), the CSV of each receipt, and the PDFs with `--out`.
- `tgss vida-laboral`: the "informe de vida laboral acotado" for a date range
  (INAF0011).
- `dehu documentos`: the document and voucher of notifications already realized,
  with retries on the portal's rate limit; no notification is opened.
- Every portal is laid out by feature and by kind of file (`types/`,
  `fetchers/`, `parsers/`, `mappers/`, `selectors/`, `validators/`).
- `aeat informativas`: informative returns filed for one modelo and ejercicio
  (SCGI-DTRA, from 2020 on), with their CSV and the PDFs with `--out`.
- `aeat certificado-censal`: the "certificado de situacion censal" (EMCE-JDIT),
  emitted with the certificate's own identity and downloaded by CSV.
- `tgss deuda --tipo total`: the total debt report next to the detailed one.
- `tgss corriente`: the "certificado de estar al corriente" in its generic,
  tender, subsidy and article 42 variants (AECPSED1 options 1, 2, 3 and 5).
- `oargt recibos --importes`: today's amount per enforced receipt (principal,
  surcharge, interest, costs, total) through the portal's `CALCULAR_IMP` call.
- `tgss situacion`, `tgss nss`, `tgss datos`, `tgss alta`, `tgss empresario`:
  the affiliation reports INAF0013, INAF0007, INAF0008, INAF0009 and INAF0005.
- `tgss bases`: the "informe de bases y cuotas ingresadas" for one year
  (AESRCUS3), with the monthly rows per régimen next to the PDF.
- `sepe prestacion` and `sepe certificado`: the last unemployment benefit and
  the "certificado de situacion" at the SEPE, through its Cl@ve relay.
