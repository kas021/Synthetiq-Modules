# AniGo metadata

Binary-only reference for the `anigo` block that AniGo reads from a module's
`module.json`, and for the repository fields AniGo relies on. Editable module
source code is intentionally not published here, and this document does not
change that: it describes metadata, not scripts.

Both Synthetiq Flux and Synthetiq Anime carry the block. Other modules do not,
and AniGo ignores them. Unknown keys are ignored and every field except
`contract` is optional, so an older AniGo can still read a newer block.

## The `anigo` block

`contract` (integer, required)
: Version of this metadata contract. Currently `1`. A module that declares a
  newer contract than the installed AniGo understands is refused with a
  "needs a newer version" message.

`hosts` (array of strings)
: Hostnames the module may contact, exact match, lower case. Requests are
  HTTPS only, default port, no credentials in the URL. Anything else is
  blocked by the host app. Redirects are not followed.

`mediaGrant` (object)
: Lets the module play media from hosts that are not in `hosts` but are named
  by the provider's own play response.
  - `path`: request path that returns the play response, for example
    `/api/play`. Only responses from this path are inspected.
  - `tracks`: where the media URLs are in that JSON response. Grammar:
    dotted keys, with `[]` meaning "every element of this array", for example
    `a.b[].c`. `tracks[].src` takes the `src` of every element of `tracks`.
    At most 32 hosts are granted per response, bodies over 512 KB are
    ignored, and a grant lasts for one module invocation only. Grants are
    read-only media access, never script access.

`episodeRef` (object)
: Reference strings handed to the module, keyed by id space (`anilist`,
  `mal`). Each value is a template. Placeholders: `{anilist}`, `{mal}`,
  `{episode}`, `{season}`. A template that still contains `{anilist}` when no
  AniList id is known is not used.

`languages` (array of `"sub"` / `"dub"`)
: The audio modes the module can serve. One audio mode, one route: a module is
  never asked for a mode it does not list.

`audioLanguage` (string)
: Language code of the spoken audio in the `dub` mode, for example `en`.
  This declares what the module promises; it does not replace the host's own
  language checks.

`captions` (string)
: The audio mode in which the module supplies captions, for example `sub`.
  In other modes captions are not requested.

`captionLanguages` (array of strings)
: Language codes of the captions the module supplies in the `captions` mode.

`captionsRequired` (boolean)
: When `true`, in the mode named by `captions` a route without a caption in
  one of `captionLanguages` is rejected rather than played without captions.

`skipFields` (object)
: Names of the fields in the module's result that carry skip ranges:
  `intro` (opening) and `outro` (ending). Each field's value is
  `[start, end]` in seconds. Anything else is ignored.

`idSpace` (string)
: The id space the module natively uses, `mal` or `anilist`. When AniGo has
  no better id it fills the `episodeRef` template for this space.

`needsAnilistId` (boolean)
: When `true`, AniGo prefers the AniList id and uses the `anilist` template;
  when no AniList id is known it falls back to the `mal` template.

`seasons` (array of integers)
: Seasons the module addresses correctly. Anything outside the list is not
  routed to this module, because the provider's numbering would be ambiguous.

`requires` (object)
: Runtime features the module needs; a host that does not know a key ignores it. `timers: true` means the module uses
  `setTimeout`, with delays up to 25 seconds. The host provides it;
  `clearTimeout` may be a no-op, so a module must not depend on cancelling a
  timer.

`data` (object)
: Companion data files, by URL, in the formats owned by the AnyGo-Packs
  repository and the AniGo app (this document does not repeat them):
  - `catalogue`: the clip database (`clip-db.json`).
  - `artwork`: poster and banner overrides (`lab-artwork.json`).
  - `markers`: opening and ending markers (`markers.v1.json`).
  - `genres`: discovery genre data (`discovery-genres.json`).

## Repository additions

`repository.json` carries two fields beyond the existing Synthetiq Player
ones. Synthetiq Player ignores both.

`publicKeyJwk`
: The signing public key as a JWK (`kty` `EC`, `crv` `P-256`, `x`, `y`; never
  the private part). It is not covered by any signature, so it proves nothing
  by itself. AniGo pins it the first time a repository is added and refuses
  later listings signed with a different key.

`compatibility` (per module)
: Which clients the module is made for, as `{"client": level}`; for AniGo,
  `{"anigo": 1}`. A module without the entry is not offered to AniGo.

## Signed messages

All signatures are ECDSA P-256 with SHA-256, in IEEE P1363 form (the 64 byte
`r || s`), base64 encoded. Each message is the listed values as UTF-8 text,
joined by a single `\n`, with no trailing newline. An absent optional value is
an empty string.

Module (`modules[].signature`):

    moduleId
    moduleVersion
    moduleFamilyId (or empty)
    moduleIdentity (or empty)
    moduleIdentityNumber (or empty)
    contentType
    minAppVersion
    publishedAtMs
    packagePath
    sha256

Bundle (`bundle.signature`):

    bundle
    bundle version
    minAppVersion
    publishedAtMs
    packagePath
    sha256

Default modules (`defaultModulesSignature`, only when defaults are listed):

    repositoryId
    publishedAtMs
    default video module (or empty)
    default image module (or empty)
    default music module (or empty)

Index (`signature`):

    schemaVersion
    repositoryId
    name
    enabled (true or false)
    publishedAtMs
    bundle.signature
    each modules[].signature, in listed order

`packagePath` is the download path of the package, not its full URL, so a
mirror can serve the same files under a different host. `publishedAtMs` is
shared by the whole index; a client refuses a listing older than one it has
already accepted.
