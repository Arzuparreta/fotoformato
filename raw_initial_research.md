> Historical notes from the start of the project. See the [current strategy](docs/seo-strategy.md) for positioning and monetization.

A website that gives you a photo ready to upload to the platform you choose, without having to use several tools to convert, crop, or compress it.

# Problem

When you change your profile picture, a photo taken on your phone may be in HEIC, exceed the file-size limit, or have different dimensions or proportions from those the platform asks for.

# How it would work

1. Choose the platform and what the image is for, such as a profile picture.
2. Upload the original photo, including HEIC files.
3. Download a version in an accepted format, with the right aspect ratio and pixel dimensions and a file size below the limit.

The promise is that the file can be uploaded on the first attempt to supported platforms, without any further conversion or adjustments. To deliver that, we would need to verify the output against each platform's requirements and keep them up to date.

# Open decisions

- **Hosting and processing.** Consider whether to self-host the service.
- **Monetization.** The model is still open.

## Name and positioning on Google

Choose the product name and how to present it so that as many people as possible can find it when they need to prepare a photo for upload.

- **What people search for.** Start with the operation they think they need, such as “HEIC to JPG,” “JPG to PNG,” “image compressor,” or “make my image smaller.” They may already have a destination in mind that they leave out of the search. These are queries to validate. Demand is still unmeasured.
- **Where there may be room.** The tools competing for those searches are general converters and compressors. Complete the task the person searched for, then help them prepare the image for a destination if they intend to upload it somewhere.
- **Name and entry pages.** Give the brand and each tool page separate names. Start with pages that complete a specific task. Platform pages can complement those entry pages.

### Positioning hypothesis

The “HEIC to JPG” page converts the photo to JPG directly. If someone says the photo is for GitHub, the tool also adjusts the file size and dimensions, lets them review the crop, and shows them where to upload it. The optional question is “Where are you uploading it?” People who only want to convert can download the result immediately.

Someone may search for “HEIC to JPG” when their goal is to upload a GitHub profile picture. Conversion handles the format. Choosing GitHub also lets the tool check the file size and dimensions against its official rules. [GitHub profile-picture requirements](https://docs.github.com/en/account-and-profile/reference/profile-reference#profile-picture-requirements)

**First acquisition test.** Choose one conversion query and one compression query. Review the competition in Spanish and see whether a more specific query such as “convert HEIC to JPG on iPhone” also fits. Put the tool directly on those pages and measure organic impressions and clicks, downloads, and destination-guide use separately. Search acquisition needs its own test.

# Similar tools and what remains to be tested

Several tools already handle this workflow. HEIC input, resizing, and compression are widely available together. The comparison below is based on what the tools document. Their output still needs to be tested on the destination platforms.

- **My Botsy** accepts HEIC, offers preset dimensions, and compresses JPG or WebP to a maximum file size in KB. The documented workflow leaves it to the user to enter any limit the destination requires. If the tool cannot reach it, it suggests reducing the dimensions. [My Botsy](https://mybotsy.com/image-resizer)
- **Moob** automatically applies a file-size limit when the preset includes one. Users choose the output format. Moob asks them to check whether the destination accepts WebP and warns that it cannot compress a PNG to fit the limit. [Moob](https://moob.app/tools/image-resizer)
- **PixelKit** accepts HEIC and combines output format, dimensions, and maximum file size in several presets. Its LinkedIn personal banner preset exports JPG up to 500 KB. LinkedIn accepts JPG or PNG up to 8 MB, so the lower cap can sacrifice quality on some inputs. [PixelKit](https://www.pixelkit.app/social-media-image-resizer/) · [LinkedIn banner requirements](https://www.linkedin.com/help/linkedin/answer/a568217/add-or-change-the-background-photo-on-your-profile)
- **SnapToKB** combines HEIC conversion, compression, and destination presets. It can export several versions in a ZIP. It says it may switch to WebP or reduce the dimensions to get closer to some file-size targets with transparent images or flat-color PNGs. Test what each preset does when the destination requires keeping both. [SnapToKB](https://snaptokb.com/)

## What to test before deciding

Compare the tools on an iPhone with a real HEIC photo, a large photo, and a transparent PNG. Pick two destinations, such as an X profile photo and a LinkedIn profile photo or banner. Record how many steps each tool needs, whether it asks for the limit or output format, how it frames the image, and the format, dimensions, and file size it delivers. Check the output against the official documentation and verify that the destination accepts it in an authorized test environment.

Test whether the tool can get a photo ready for a specific destination from a phone without requiring the person to learn the upload rules or repeat the process. If the alternatives already do this just as well, look for a more specific use case before building.
