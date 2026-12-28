# Nguồn dữ liệu màu / Colour data sources

Các bảng màu trong `app/src/main/assets/looks` được tính ra từ những nguồn dưới đây bằng
`tools/looks/bake_looks.py`.

| Bảng màu | Nguồn | Giấy phép |
| --- | --- | --- |
| Provia, Velvia, Astia, Classic Chrome, Reala Ace, Pro Neg. Hi/Std, Classic Neg., Nostalgic Neg., Eterna, Bleach Bypass | [abpy/FujifilmCameraProfiles](https://github.com/abpy/FujifilmCameraProfiles) | CC BY-NC-SA 4.0: phải ghi nguồn, **không được bán**, bản sửa đổi giữ cùng giấy phép |
| Forte Chrome | Ước lượng từ bảng Velvia ở trên, chỉnh theo một ảnh X-T6 trên [fujistyleapp.com](https://www.fujistyleapp.com/film-simulations/compare/) | CC BY-NC-SA 4.0 (theo bảng Velvia) |
| Acros | [pyrocat101/Fujifilm-LUTs](https://github.com/pyrocat101/Fujifilm-LUTs), tính từ LUT F-Log2C của Fujifilm | **Không ghi giấy phép** |
| Sony ST, PT, NT, VV, VV2, FL, FL2, FL3, IN, SH, BW, SE | [751K/sony-look-bridge](https://github.com/751K/sony-look-bridge) v5.0.0 | Code là MIT, nhưng **giấy phép đó không bao gồm thông số màu của Sony** |
| Ricoh Positive Film, Negative Film, Cinema (Yellow), Cinema (Green), Cross Processing, Vivid, Soft Monotone, Hi-Contrast B&W | [xxhgkd/ricoh-pentax-sooc-simulator](https://github.com/xxhgkd/ricoh-pentax-sooc-simulator) v3.5.11, tính từ phần mềm của máy Ricoh GR IV | Code là MIT, nhưng **giấy phép đó không bao gồm thông số màu của Ricoh** |
| Ricoh Positive Film GR IIIx, Bleach Bypass, Retro | Số đo của GR Color Engine by callmeSeva ([fspseva/gr-color-engine](https://github.com/fspseva/gr-color-engine), [callmeseva.cc/recipelab](https://callmeseva.cc/recipelab)), đo từ ảnh của một máy GR IIIx | CC BY-NC 4.0: phải ghi nguồn, **không được bán** |
| Sigma Teal and Orange, Powder Blue, Warm Gold, Cinema, Sunset Red, Forest Green, FOV Classic Yellow, FOV Classic Blue, Portrait, Landscape, Vivid, Neutral | [mutability00/sigma-fp-luts](https://github.com/mutability00/sigma-fp-luts) v1.0 của fanwuxun, màu của máy Sigma fp, tính lại để áp cho ảnh thường | CC BY-NC 4.0: phải ghi nguồn, **không được bán** |
| Sigma Monochrome, Duotone R1 | Ước lượng từ ảnh mẫu trong [Sigma Color Mode Library](https://www.sigma-global.com/en/shooting-with-sigma/sigma_color_mode_library/) | Không dùng tệp nào của Sigma |

Ảnh mẫu dùng để kiểm tra bảng màu, không chép vào repository: [Sony Creative Look](https://www.sony.co.uk/interchangeable-lens-cameras/creativelook),
[friimaind/film-simulations-comparator](https://github.com/friimaind/film-simulations-comparator) (X-M5, X-T50, X-E5),
[fujistyleapp.com](https://www.fujistyleapp.com/film-simulations/compare/) (X-T6) và
[Sigma Color Mode Library](https://www.sigma-global.com/en/shooting-with-sigma/sigma_color_mode_library/).
Màu Ricoh chưa có ảnh mẫu cùng một cảnh để kiểm tra; hai nguồn GR IV và GR IIIx chỉ được so với nhau.

Ảnh trong `docs/library.jpg` và `docs/app-icons.jpg` là bộ ảnh thử [Kodak Lossless True Color Image Suite](https://r0k.us/graphics/kodak/).
Ảnh tách cà phê trong `docs/border.jpg`, `docs/border-designs.jpg`, `docs/border-panel.jpg`, `docs/find-masks.jpg`, `docs/remove.jpg` và `docs/windows-masks.jpg` là của Rachel Michetti, lấy từ [scikit-image](https://github.com/scikit-image/scikit-image), CC0.
Ảnh khỉ bông trong `docs/denoise.jpg` lấy từ ảnh mẫu của [darktable-ai](https://github.com/darktable-org/darktable-ai), GPL-3.0.
Bức tranh cậu bé đội tóc giả trong `docs/people.jpg` và `desktop/src/test/resources/painting.jpg` do Pietro Antonio Lorenzoni vẽ năm 1763, thuộc phạm vi công cộng.
Ảnh phi hành gia trong `docs/ricoh.jpg` và `docs/sigma.jpg` là của NASA, thuộc phạm vi công cộng, cũng lấy từ scikit-image.

## Mã nguồn dùng lại

| Phần | Nguồn | Giấy phép |
| --- | --- | --- |
| Đọc ảnh RAW (`native/raw`, `libdarkroom_raw.so`) | [storytold/lightcraft](https://github.com/storytold/lightcraft) (`lightcraft-raw`, `lightcraft-raster`, `lightcraft-color`) và các thư viện Rust đi kèm, ghi trong `native/raw/Cargo.lock` | MIT hoặc Apache-2.0 |
| Mở ảnh HEIC trong bản Windows (`native/raw/src/heic.rs`, `darkroom_raw.dll`) | [heic-rs](https://github.com/tbraun96/heic-rs) 0.1.4, gọi qua `craft-heif` của [storytold/craft-libs](https://github.com/storytold/craft-libs) | MIT hoặc Apache-2.0. Giấy phép này là của mã nguồn, không gồm bằng sáng chế của chuẩn nén HEVC mà ảnh HEIC dùng |
| Công thức các công cụ chỉnh ảnh và đường tông mặc định của ảnh RAW (`imaging/Tone.kt`, `imaging/ToneCurve.kt`, `imaging/ColorTools.kt`, `imaging/Develop.kt`, `imaging/EditShader.kt`) | Viết lại bằng Kotlin và GLSL theo LightCraft | MIT hoặc Apache-2.0 |
| Màu của từng máy ảnh khi đọc RAW | Bảng đo [rawtoaces-data](https://github.com/AcademySoftwareFoundation/rawtoaces-data) có sẵn trong LightCraft | Apache-2.0 |
| Cách bố trí màn hình chỉnh ảnh (`ui/Editor.kt`, `ui/EditSlider.kt`, `ui/CurvePanel.kt`, `ui/ColorPanels.kt`) | Viết riêng bằng Compose, theo bố cục của [bearcraft-studios/lightcraft-android](https://github.com/bearcraft-studios/lightcraft-android) | MIT hoặc Apache-2.0 |
| Cách bố trí trang ảnh (`ui/LibraryScreen.kt`) | Viết riêng bằng Compose, theo bố cục của Lightroom Mobile; không dùng hình ảnh hay mã nguồn của Adobe | |
| Chữ trong logo (`logo_word.xml`) | [Outfit](https://github.com/Outfitio/Outfit-Fonts) Bold, đã đổi thành nét vẽ | SIL OFL 1.1 |
| Biểu tượng của các công cụ | [Material Symbols](https://github.com/google/material-design-icons) | Apache-2.0 |
| Đọc và ghi thông tin EXIF trong bản Windows | Thư viện `androidx.exifinterface` của Google, cùng bản với app Android | Apache-2.0 |
| OpenGL ES trên Windows (`av_libglesv2.dll`) | [ANGLE](https://chromium.googlesource.com/angle/angle) của Google, bản dựng sẵn của [Avalonia](https://github.com/AvaloniaUI/angle), tải từ NuGet lúc build | BSD 3-Clause |
| Giao diện của bản Windows và bản thử trên trình duyệt | [Compose Multiplatform](https://github.com/JetBrains/compose-multiplatform) và [Skiko](https://github.com/JetBrains/skiko) | Apache-2.0, trong đó có Skia theo BSD 3-Clause |
| Phông chữ của bản Windows và bản thử trên trình duyệt (`desktop/src/main/resources/fonts`) | [Roboto](https://github.com/googlefonts/roboto-2) và [Noto Serif](https://github.com/notofonts/latin-greek-cyrillic), là các phông mà điện thoại Android có sẵn | Apache-2.0 và SIL OFL 1.1 |
| Bản thử trên trình duyệt | [Kotlin](https://github.com/JetBrains/kotlin), [kotlinx-browser](https://github.com/Kotlin/kotlinx-browser) và [js-joda](https://github.com/js-joda/js-joda) | Apache-2.0; js-joda là BSD 3-Clause |
| Chạy mô hình AI trên máy | [ONNX Runtime](https://github.com/microsoft/onnxruntime) 1.28.0 của Microsoft | MIT |
| Thư viện C++ mà ONNX Runtime cần trên Windows (`msvcp140_1.dll`) | Microsoft Visual C++ 2015-2022 Redistributable, tệp gốc có chữ ký của Microsoft, lấy từ gói `javafx-graphics` 21.0.5 của [OpenJFX](https://openjfx.io) lúc build; không dùng phần nào khác của OpenJFX | [Điều khoản của Microsoft](https://visualstudio.microsoft.com/license-terms/) cho các tệp được phép đi kèm app |
| Nối hai máy qua internet | [iroh](https://github.com/n0-computer/iroh) 2.0.0 của n0, gọi qua [JNA](https://github.com/java-native-access/jna) 5.19.1 | MIT hoặc Apache-2.0; JNA là Apache-2.0 hoặc LGPL 2.1 |
| Làm sắc mép của vật thể tìm được (`imaging/SharpMask.kt`) | Viết riêng theo bài báo "Guided Image Filtering" của He, Sun và Tang | |

Phần còn lại của app được viết riêng.

## Mô hình AI

App tải các tệp này về máy khi cần, chúng không nằm trong app. Trọng số được đổi sang float16 bằng `tools/models/half.py` để tệp
nhỏ còn một nửa.

| Tệp | Mô hình | Giấy phép |
| --- | --- | --- |
| `subject.onnx` | [BiRefNet_lite](https://github.com/ZhengPeng7/BiRefNet) của Peng Zheng và cộng sự, trọng số trong bản phát hành v1, xuất lại bằng `tools/models/subject.py` | MIT |
| `things-look.onnx`, `things-find.onnx` | [SAM 2.1 Hiera Tiny](https://github.com/facebookresearch/sam2) của Meta, bản ONNX trong [darktable-ai](https://github.com/darktable-org/darktable-ai) 5.6.0 | Apache-2.0 |
| `noise.onnx` | UNet của [nind-denoise](https://github.com/trougnouf/nind-denoise) của Benoit Brummer, bản ONNX trong darktable-ai 5.6.0, sửa bằng `tools/models/noise.py` để nhận ô ảnh cỡ bất kỳ | GPL-3.0 |
| `face-find.onnx` | [YuNet](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet) của Shiqi Yu và cộng sự, bản 2023mar, giữ nguyên | MIT |
| `face-marks.onnx`, `person-parts.onnx` | [Face Landmarker và Selfie Segmenter nhiều lớp](https://ai.google.dev/edge/mediapipe/solutions/guide) của Google MediaPipe, đổi sang ONNX bằng `tools/models/portrait.py` | Apache-2.0 |
| `remove.onnx` | [Big-LaMa](https://github.com/advimman/lama) của Roman Suvorov và cộng sự, trọng số lấy từ bản TorchScript của [Sanster/models](https://github.com/Sanster/models), xuất lại bằng `tools/models/remove.py` | Apache-2.0 |

## Hộp phim và cuộn phim trong menu

Hình được vẽ bằng mã (`ui/FilmPicture.kt`, `ui/FilmLabels.kt`), không dùng tệp hình nào của các hãng. Cách phối màu và bố cục
của các hộp Fujifilm theo hình trên trang [Film Simulation](https://www.fujifilm-x.com/global/products/film-simulation/)
của hãng, trừ Forte Chrome chưa có hộp để theo. Nhãn của Sony, Ricoh và Sigma là mẫu tự vẽ, các hãng này không có hộp phim
như vậy. Gợi ý sử dụng được viết riêng, dựa trên mô tả của Fujifilm, của Sony trong
[Help Guide](https://helpguide.sony.net/ilc/2530/v1/en/contents/0411B_creative_look.html) và của Sigma trong
[Color Mode Library](https://www.sigma-global.com/en/shooting-with-sigma/sigma_color_mode_library/); Ricoh chỉ mô tả hai
màu Cinema, các màu còn lại dựa trên bảng màu trong app.

Chữ trên nhãn dùng phông tự do gần giống chữ trên hộp phim, đã cắt bớt ký tự và đổi tên. Tất cả theo giấy phép
[SIL OFL 1.1](https://openfontlicense.org):

| Tệp (`app/src/main/res/font`) | Phông gốc | Bản quyền |
| --- | --- | --- |
| `film_flared.ttf` | Marcellus | Copyright (c) 2012 by Brian J. Bonislawsky DBA Astigmatic (AOETI) |
| `film_bold.ttf`, `film_slant.ttf` | Alegreya Sans Bold, Black Italic | Copyright 2013 The Alegreya Sans Project Authors |
| `film_condensed.ttf` | Fira Sans Extra Condensed SemiBold | Copyright 2012-2016, The Mozilla Foundation and Telefonica S.A. |
| `film_slim.ttf` | Voltaire | Copyright 2011 The Voltaire Project Authors |
| `film_round.ttf` | Montserrat SemiBold | Copyright 2011 The Montserrat Project Authors |
| `film_serif.ttf` | EB Garamond SemiBold | Copyright 2017 The EB Garamond Project Authors |
| `film_square.ttf` | Saira Bold | Copyright 2020 The Saira Project Authors |

## Logo trên khung ảnh

| Logo (`app/src/main/res/drawable/brand_*.xml`) | Nguồn | Giấy phép của tệp hình |
| --- | --- | --- |
| Sony, Fujifilm, Nikon, Leica, Panasonic, DJI, Samsung, Apple, Google, Xiaomi | [Simple Icons](https://github.com/simple-icons/simple-icons) 16.41.0 | CC0 1.0. Simple Icons lưu ý rằng giấy phép này không bao gồm quyền nhãn hiệu |
| Canon | Gói npm `@thesvg/icons` 4.1.9 | Gói này ghi là không đủ điều kiện bảo hộ bản quyền, vẫn là nhãn hiệu của Canon |
| Chữ α của Sony | Vẽ lại bằng tay cho app này, không phải tệp của Sony | |

Các mẫu khung theo bố cục của app OneLine; hình vẽ và mã nguồn được viết riêng, không dùng tệp nào của OneLine. Cành hoa
đào của mẫu Hoa đào (`border_blossom.webp`) được vẽ bằng `tools/border/blossom.py`, khác với hình màu nước trong OneLine.

## Khi chia sẻ app

App miễn phí và không thương mại. Không được bán app khi còn các bảng Fujifilm, Sigma hoặc các bảng đo từ GR IIIx.

Chưa có giấy phép nào cho phân phối lại `acros.lut`, các tệp `sony_*.lut` và các tệp `ricoh_*.lut` tính từ GR IV. Chủ sở hữu có thể
yêu cầu gỡ, và khi đó phải bỏ các tệp này cùng những bản cài có chúng.

Fujifilm, Provia, Velvia, Astia, Acros, Eterna, Sony, Ricoh, GR và Sigma là nhãn hiệu của chủ sở hữu tương ứng, chỉ
dùng ở đây để gọi tên màu. App không liên kết với Fujifilm, Sony, Ricoh hay Sigma.

Logo trên khung ảnh cũng là nhãn hiệu của các hãng, chỉ dùng để cho biết ảnh chụp bằng máy nào. Các hãng không tài trợ
hay xác nhận app này. Khi phát hành app cần xem lại quy định nhãn hiệu của từng hãng.
