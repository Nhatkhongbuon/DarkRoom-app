# DarkRoom

App chỉnh màu ảnh cho Android và Windows, mở được cả ảnh RAW. Mọi thứ chạy trên máy của bạn, không cần tài khoản. App miễn phí và
không thương mại. Trang này chỉ chứa bản cài, không có mã nguồn của app.

**[Tải DarkRoom](https://github.com/Nhatkhongbuon/DarkRoom-app/releases)**

Lấy tệp ở bản trên cùng: `.apk` cho Android, `.msi` cho Windows. Có bản chỉ dành cho một loại máy. Nếu bản đó không có tệp cho máy của
bạn, hãy lấy ở bản gần nhất bên dưới có tệp đó.

## Cài lần đầu

**Android 8 trở lên** (điện thoại 64 bit): tải tệp `.apk`, mở nó và cho phép cài từ nguồn này. Nếu máy Galaxy chặn, tạm tắt *Tự động
chặn* trong Cài đặt > Bảo mật và riêng tư, rồi bật lại sau khi cài.

**Windows 10 và 11**: tải tệp `.msi` và mở nó, chọn thư mục cài rồi bấm *Cài đặt*. Bộ cài chưa có chữ ký số nên Windows có thể cảnh báo;
chọn *Thông tin thêm* rồi *Vẫn chạy*.

Chỉ tải app từ trang này. Từ lần sau, app tự tìm bản mới ở đây và hỏi trước khi cài.

## Internet và quyền riêng tư

App chỉ dùng internet để tìm bản mới, tải mô hình AI khi bạn cần tới, đồng bộ giữa hai máy của chính bạn nếu bạn bật, và đếm số máy
đang dùng. Ảnh không được gửi cho người làm app.

Để đếm, mỗi ngày một lần app báo cho người làm app loại máy (Android hay Windows), phiên bản app và số ngày từ lần báo trước. Không có tên
hay mã máy, và máy chủ không lưu địa chỉ mạng. Phần này không tắt được trong app.

Mỗi người dùng một mã ghép đôi riêng cho các máy của mình. Ghép đôi là giữ chung cả thư viện, không phải để chia sẻ ảnh với bạn bè.

## Nguồn và giấy phép

[NOTICE.md](NOTICE.md) ghi nguồn của các bảng màu, phông chữ, logo, thư viện và mô hình AI. Một số bảng màu và mô hình không cho phép
bán, nên không được bán app này. Mô hình khử nhiễu theo GPL-3.0; cách tạo ra tệp đó ở [models](models).

DarkRoom không liên kết với Fujifilm, Sony, Ricoh, Sigma hay hãng máy ảnh nào khác.

## In English

DarkRoom is a free photo editor for Android and Windows that also opens RAW files. Download the `.apk` or the `.msi` from the
newest of the [releases](https://github.com/Nhatkhongbuon/DarkRoom-app/releases) that has it, as some are for one kind of device only.
The app finds later versions by itself. It is in Vietnamese and can be switched to English in its menu.

To count how many devices use it, the app tells its author once a day the kind of device (Android or Windows), its own version and how many
days ago it last did so. It sends no photos, names or device IDs, and the server keeps no network addresses. This cannot be turned off in
the app.
