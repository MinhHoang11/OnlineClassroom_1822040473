// Lỗi nghiệp vụ có mã HTTP; middleware errorHandler chuyển thành JSON { success: false, message }
export default class ApiError extends Error {
  constructor(statusCode, message, { errors, code } = {}) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    if (errors) this.errors = errors;
    if (code) this.code = code;
  }

  static badRequest(message = 'Dữ liệu không hợp lệ', errors) {
    return new ApiError(400, message, { errors });
  }

  static unauthorized(message = 'Bạn cần đăng nhập để tiếp tục') {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Bạn không có quyền thực hiện thao tác này', code) {
    return new ApiError(403, message, { code });
  }

  static notFound(message = 'Không tìm thấy dữ liệu') {
    return new ApiError(404, message);
  }

  static conflict(message = 'Dữ liệu đã tồn tại') {
    return new ApiError(409, message);
  }
}
