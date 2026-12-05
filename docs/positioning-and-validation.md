# Positioning and validation

## How people find the tool

The starting point is an existing iPhone workflow. Someone searches for “HEIC to JPG,” opens a tool such as iLoveIMG, selects a photo, and saves the result. They may already know where the photo is going. The choice of search terms often reflects the immediate problem they need to solve.

| What the person needs | Example searches |
| --- | --- |
| Change the format | “HEIC to JPG,” “convert HEIC to JPG on iPhone,” “JPG to PNG” |
| Reduce the file size | “compress image,” “make my image smaller,” “make my image less than 1 MB” |
| Prepare a profile photo | “convert photo for profile picture,” “resize photo for profile picture” |

Name each tool page after the task it completes. Choose the product name separately. Pages for a platform or a specific use can help people whose searches already mention it.

## What the first search pass found

- **iLoveIMG is the first benchmark for conversion and compression.** It appeared in the Bing sample set to Spain for “HEIC to JPG,” “convertir HEIC a JPG,” “comprimir imagen,” and “convertir JPG a PNG.” Its site has a dedicated tool page for each operation. [HEIC converter](https://www.iloveimg.com/convert-to-jpg/heic-to-jpg) · [Image compressor](https://www.iloveimg.com/compress-image)
- **FreeConvert is a benchmark for doing several operations on one page.** It appeared for “HEIC to JPG” in the same sample. Its converter already lets users specify output dimensions and a maximum file size. The proposed destination picker would supply those settings for the user. [FreeConvert](https://www.freeconvert.com/heic-to-jpg)
- **Profile-photo wording has several meanings.** The broader search for “convert photo for profile picture” surfaced profile-picture makers and instructions for changing a photo. Test resizing and cropping language as well to see which results address preparing an existing image. [Adobe Express profile-picture maker](https://www.adobe.com/express/create/profile-picture) · [GitHub profile instructions](https://docs.github.com/en/account-and-profile/tutorials/personalize-your-profile)
- **Autocomplete gives us additional wording to check.** Google suggested phrases including “convertir HEIC a JPG desde iPhone” (convert HEIC to JPG from iPhone) and “cómo hacer que mi imagen pese menos de 1 MB” (how to make my image less than 1 MB). We have yet to verify Google rankings or measure search volume. [How Google autocomplete works](https://support.google.com/websearch/answer/7368877?hl=en)

## First test on mobile

1. **Check one conversion query and one compression query.** Start with “HEIC to JPG” and “compress image,” along with their Spanish equivalents. Check the iPhone and file-limit variants to see whether they surface a more specific task. Record the query, language, market, date, and the organic pages that appear on mobile Google.
2. **Use the pages people encounter.** On an iPhone, follow each promising result from the search page to the saved file. Start with iLoveIMG as the known baseline. Record the taps, required choices, time to download, and any extra steps to reach the intended output. Use the same input across tools.
3. **Test a working tool on each of the two entry pages.** The conversion page should offer a JPG download as soon as the photo is converted. The compression page should make it clear what size was achieved. Measure search impressions and clicks, completed downloads, and optional destination use separately.

These measurements answer different questions. Impressions and clicks show whether people find and choose the page. Downloads show whether visitors complete the task. Destination use shows whether people want help with the next step.

## Optional destination

Offer “Where are you uploading it?” once an image is selected. Someone who only needs a JPG can download it immediately. Someone preparing a GitHub profile photo can use the same image, review the crop, and get a file within GitHub's published limits. The tool can then point them to the upload settings. [GitHub profile-picture requirements](https://docs.github.com/en/account-and-profile/reference/profile-reference#profile-picture-requirements)

Use SnapToKB and PixelKit to benchmark this part of the flow. SnapToKB already offers HEIC conversion and tailored exports. PixelKit publishes a 500 KB cap for its LinkedIn personal banner preset. LinkedIn documents an 8 MB cap. Check whether using the published limit makes a visible difference on realistic files. [SnapToKB](https://snaptokb.com/) · [PixelKit](https://www.pixelkit.app/social-media-image-resizer/) · [LinkedIn banner requirements](https://www.linkedin.com/help/linkedin/answer/a568217/add-or-change-the-background-photo-on-your-profile)

Pick a destination tied to a problem observed in the mobile test. Try direct upload as the baseline, then test the equivalent export from the tools. Use a real iPhone HEIC, a photo that exceeds the destination's size limit, and a transparent PNG. Check the downloaded format, pixel dimensions, file size, and crop, then verify first-attempt acceptance in an authorized test account. Any destination the product supports needs a source for its rules and a way to keep them current.

## Open decisions

- Product name and the first search pages to ship.
- Hosting and where image processing runs, including whether to self-host.
- Monetization.
