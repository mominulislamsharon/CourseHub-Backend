import { Response } from "express";

interface IApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  meta?: unknown;
}

interface ISendResponse<T> {
  res: Response;
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  meta?: unknown;
}

const sendResponse = <T>({
  res,
  statusCode,
  success,
  message,
  data,
  meta,
}: ISendResponse<T>) => {
  const responseData: IApiResponse<T> = {
    success,
    message,
    ...(data !== undefined && { data }),
    ...(meta !== undefined && { data }),
  };

  return res.status(statusCode).json(responseData);
};

export default sendResponse;
