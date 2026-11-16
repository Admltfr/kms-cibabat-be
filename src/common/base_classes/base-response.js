import StatusCodes from "../enums/status-codes.enum.js";

class BaseResponse {
  static success(res, data = null, message = StatusCodes.OK.message, pagination = null) {
    const response = {
      code: StatusCodes.OK.code,
      success: true,
      status: StatusCodes.OK.codeName,
      message: message,
    };

    if (pagination !== null) {
      response.pagination = pagination;
    }

    if (data !== null && data !== undefined) {
      response.data = data;
    }

    return res.status(StatusCodes.OK.code).json(response);
  }

  static created(res, data = null, message = StatusCodes.CREATED.message) {
    const response = {
      code: StatusCodes.CREATED.code,
      success: true,
      status: StatusCodes.CREATED.codeName,
      message: message,
    };

    if (data !== null && data !== undefined) {
      response.data = data;
    }

    return res.status(StatusCodes.CREATED.code).json(response);
  }
}

export default BaseResponse;
