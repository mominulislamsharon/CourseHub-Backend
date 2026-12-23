import AppError from "../../errors/AppError";
import { ICourse } from "./course.interface";
import Course from "./course.model";

const createCourse = async (
  payload: Omit<ICourse, "instructor">,
  instructorId: string,
) => {
  const course = await Course.create({
    ...payload,
    instructor: instructorId,
  });

  return course;
};

const getMyCourses = async (instructorId: string) => {
  return await Course.find({ instructor: instructorId }).sort({
    createdAt: -1,
  });
};

const getSingleCourse = async (courseId: string, instructorId: string) => {
  const course = await Course.findOne({
    _id: courseId,
    instructor: instructorId,
  });

  if (!course) {
    throw new AppError(404, "Coruse not found");
  }

  return course;
};

const updateCourse = async (
  courseId: string,
  instructorId: string,
  payload: Partial<ICourse>,
) => {
  const course = await Course.findOne({
    _id: courseId,
    instructor: instructorId,
  });

  if (!course) {
    throw new AppError(404, "Course not found");
  }

  Object.assign(course, payload);
  await course.save();

  return course;
};

const deleteCourse = async (courseId: string, instructorId: string) => {
  const course = await Course.findOneAndDelete({
    _id: courseId,
    instructor: instructorId,
  });

  if (!course) {
    throw new AppError(404, "Course not found");
  }
  return course;
};

export default {
  createCourse,
  getMyCourses,
  getSingleCourse,
  updateCourse,
  deleteCourse,
};
