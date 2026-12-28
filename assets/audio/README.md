# Noizora Sound Library — Audio Asset Workflow

This directory holds the centralised manifest (`samples.json`) and web-optimised, **approved** appliance sound recordings for the Noizora Sound Library.

## Rules

1. **Real recordings only.** Never commit synthetic audio, generated noises, or stock recordings presented as Noizora originals.
2. **Privacy screening required before publishing.** Verify that each recording contains no background conversations, names, phone numbers, addresses, serial numbers, or account details.
3. **Strip identifying metadata.** Remove unnecessary EXIF/ID3/location tags from public web derivatives.
4. **Preserve originals privately.** Keep raw source recordings outside the public website and Git repository. Store only web-optimised derivatives (MP3 or AAC/M4A) here.
5. **Do not exaggerate faults.** Avoid aggressive noise reduction or EQ that alters acoustic characteristics. Document any trimming or format conversion.
6. **Honest cause labelling.** Never mark a suspected fault as confirmed unless independently verified.

## Adding a Recording

1. Place the web-optimised file (e.g. `wm-bearing-rumble-01.mp3`) inside `/assets/audio/`.
2. Add an entry to `samples` in `/assets/audio/samples.json`:

```json
{
  "id": "wm-bearing-rumble-01",
  "audioUrl": "/assets/audio/wm-bearing-rumble-01.mp3",
  "audioMimeType": "audio/mpeg",
  "title": "Deep roaring drum noise during high-speed spin",
  "applianceCategory": "washing_machine",
  "applianceType": "Front-load washing machine",
  "brand": null,
  "model": null,
  "soundCategory": "bearing_rumble",
  "alternativeDescriptions": ["jet engine", "plane taking off", "low roar"],
  "shortDescription": "Continuous low-frequency roar that rises in pitch as spin speed increases.",
  "recordingCircumstances": "Recorded from a normal standing distance in a utility room.",
  "operatingStage": "High-speed spin",
  "unitLocation": null,
  "durationSeconds": 18,
  "durationDisplay": "0:18",
  "whatToNotice": "Listen for how the pitch rises smoothly with drum acceleration rather than repeating as separate knocks.",
  "similarSounds": ["banging_spin", "grinding_scraping"],
  "possibleExplanations": ["Worn drum bearings", "Foreign object or seal friction"],
  "confirmedCause": null,
  "supportingEvidence": null,
  "confirmationStatus": "cause_unknown",
  "technicianReviewStatus": "not_reviewed",
  "reviewer": null,
  "sourceAttribution": "Original Noizora recording",
  "publicationPermission": "approved",
  "guideUrl": "/washing-machine-bearing-noise/",
  "toolUrl": "/?appliance=washer#diagnose"
}
```

### Valid `confirmationStatus` values
- `confirmed_by_qualified_technician`
- `reported_but_not_independently_confirmed`
- `cause_unknown`

### Valid `publicationPermission` values
- Only `"approved"` entries are rendered publicly. Any other value is silently excluded.

### Optional `reviewer` object (only when genuinely reviewed)
```json
{
  "name": "Reviewer Name",
  "role": "Appliance Technician",
  "qualification": "Verified qualification",
  "reviewDate": "2026-12-28",
  "scope": "Reviewed acoustic notes and possible explanations only.",
  "profileUrl": null
}
```
