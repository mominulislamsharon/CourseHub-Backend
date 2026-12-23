import AppError from "../../errors/AppError";
import { COURSE_STATUS, ICourse, ICourseQuery } from "./course.interface";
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

const getAllPublishedCourses = async (query: ICourseQuery) => {
  const {
    page = 1,
    limit = 10,
    searchTerm,
    category,
    level,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = query;

  const filter: any = {
    status: COURSE_STATUS.PUBLISHED,
  };

  // Search by course
  if (searchTerm) {
    filter.title = {
      $regex: searchTerm,
      $options: "i",
    };
  }

  //Filter by category
  if (category) {
    filter.category = {
      $regex: `^${category}$`,
      $options: "i",
    };
  }

  // Filter by level
  if (level) {
    filter.level = level;
  }

  const skip = (page - 1) * limit;

  const sort: Record<string, 1 | -1> = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate("instructor", "name emaill profileImage")
      .sort(sort)
      .skip(skip)
      .limit(limit),

    Course.countDocuments(filter),
  ]);

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    courses,
  };
};

const getPublishedCourseDetails = async (courseId: string) => {
  const course = await Course.findOne({
    _id: courseId,
    status: COURSE_STATUS.PUBLISHED,
  }).populate("instructor", "name email profileImage");

  if (!course) {
    throw new AppError(404, "Published course not found");
  }

  return course;
};

export default {
  createCourse,
  getMyCourses,
  getSingleCourse,
  updateCourse,
  deleteCourse,
  getAllPublishedCourses,
  getPublishedCourseDetails,
};
