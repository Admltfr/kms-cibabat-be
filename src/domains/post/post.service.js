import BaseService from "../../common/base_classes/base-service.js";
import moment from "moment-timezone";

class PostService extends BaseService {
  constructor() {
    super();
  }

  formatTime(date) {
    return moment(date).tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss");
  }

  async getAllPosts() {
    const posts = await this.db.post.findMany({
      include: {
        user: {
          include: { role: true },
        },
      },
      orderBy: { id: "desc" },
    });

    return posts.map((item) => ({
      post_id: item.id,
      user_id: item.user?.id,
      nama: item.user?.nama,
      role: item.user?.role?.role,
      title: item.title,
      content: item.content,
      read: item.read,
      time: this.formatTime(item.created_at),
    }));
  }

  async createPost(body) {
    const { user_id, title, content } = body;

    const user = await this.db.user.findUnique({
      where: { id: Number(user_id) },
      include: { role: true },
    });

    if (!user) {
      throw this.error.notFound("User Tidak Ditemukan");
    }

    if (user.role?.role !== "ORANG_TUA" && user.id_role !== 3) {
      throw this.error.unauthorized("User Tidak Memiliki Hak Akses");
    }

    const post = await this.db.post.create({
      data: {
        user_id: Number(user_id),
        title,
        content: content || "",
        read: 0,
      },
    });

    return post;
  }

  async getPostById(id) {
    const postId = Number(id);
    const post = await this.db.post.findUnique({
      where: { id: postId },
      include: {
        user: { include: { role: true } },
        comments: {
          include: {
            user: { include: { role: true } },
          },
          orderBy: { id: "asc" },
        },
      },
    });

    if (!post) {
      throw this.error.notFound("Data Post tidak ditemukan");
    }

    return {
      post_id: post.id,
      user_id: post.user?.id,
      nama: post.user?.nama,
      role: post.user?.role?.role,
      title: post.title,
      content: post.content,
      read: post.read,
      time: this.formatTime(post.created_at),
      comments: post.comments.map((c) => ({
        comment_id: c.id,
        user_id: c.user?.id,
        nama: c.user?.nama,
        role: c.user?.role?.role,
        content: c.content,
        time: this.formatTime(c.created_at),
      })),
    };
  }

  async updatePost(id, body) {
    const postId = Number(id);
    const post = await this.db.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw this.error.notFound("Data Post tidak ditemukan");
    }

    const updateData = {};
    if (body.title !== undefined) updateData.title = body.title;
    if (body.content !== undefined) updateData.content = body.content;
    if (body.read !== undefined) updateData.read = Number(body.read);

    const updated = await this.db.post.update({
      where: { id: postId },
      data: updateData,
    });

    return updated;
  }

  async deletePost(id) {
    const postId = Number(id);
    const post = await this.db.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw this.error.notFound("Data Post tidak ditemukan");
    }

    await this.db.comment.deleteMany({
      where: { post_id: postId },
    });

    await this.db.post.delete({
      where: { id: postId },
    });

    return null;
  }

  async showByOrangTua(id) {
    const userId = Number(id);
    const posts = await this.db.post.findMany({
      where: { user_id: userId },
      include: {
        user: { include: { role: true } },
      },
      orderBy: { id: "desc" },
    });

    if (posts.length === 0) {
      throw this.error.notFound("Data Orang Tua tidak ditemukan");
    }

    return posts.map((item) => ({
      post_id: item.id,
      user_id: item.user?.id,
      nama: item.user?.nama,
      role: item.user?.role?.role,
      title: item.title,
      content: item.content,
      read: item.read,
      time: this.formatTime(item.created_at),
    }));
  }

  async showByTenagaKesehatan(id) {
    const userId = Number(id);
    const user = await this.db.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.id_desa) {
      throw this.error.notFound("Data Pengguna atau Desa tidak ditemukan");
    }

    const parentUsers = await this.db.user.findMany({
      where: {
        id_desa: user.id_desa,
        role: { role: "ORANG_TUA" },
      },
      select: { id: true },
    });

    const parentIds = parentUsers.map((p) => p.id);

    const posts = await this.db.post.findMany({
      where: {
        user_id: { in: parentIds },
      },
      include: {
        user: {
          include: { role: true, posyandu: true },
        },
        comments: {
          include: {
            user: { include: { role: true } },
          },
        },
      },
      orderBy: { id: "desc" },
    });

    if (posts.length === 0) {
      throw this.error.notFound(
        "Data Post dari Tenaga Kesehatan tidak ditemukan",
      );
    }

    return posts.map((item) => {
      const commentsFromTenagaKesehatan = item.comments
        .filter((c) => c.user?.role?.role === "TENAGA_KESEHATAN")
        .map((c) => ({
          comment_id: c.id,
          user_id: c.user?.id,
          nama: c.user?.nama,
          role: c.user?.role?.role,
          content: c.content,
          time: this.formatTime(c.created_at),
        }));

      return {
        post_id: item.id,
        user_id: item.user?.id || null,
        nama: item.user?.nama || "-",
        role: item.user?.role?.role || "-",
        posyandu: item.user?.posyandu?.nama || "-",
        title: item.title,
        content: item.content,
        time: this.formatTime(item.created_at),
        read: item.read,
        comments: commentsFromTenagaKesehatan,
      };
    });
  }

  async changeobesitas() {
    const stats = await this.db.statistikAnak.findMany();
    let updatedCount = 0;
    for (const stat of stats) {
      if (stat.z_score_berat && stat.z_score_berat > 2) {
        await this.db.statistikAnak.update({
          where: { id: stat.id },
          data: { status_berat_badan: "Gemuk" },
        });
        updatedCount++;
      }
    }
    return { updated: updatedCount };
  }

  async changestatusLK() {
    const stats = await this.db.statistikAnak.findMany();
    let updatedCount = 0;
    for (const stat of stats) {
      if (
        stat.z_score_lingkar_kepala &&
        stat.z_score_lingkar_kepala > -2 &&
        stat.z_score_lingkar_kepala <= 2
      ) {
        await this.db.statistikAnak.update({
          where: { id: stat.id },
          data: { status_lingkar_kepala: "Normal" },
        });
        updatedCount++;
      }
    }
    return { updated: updatedCount };
  }

  // Comments functionality
  async getAllComments() {
    return await this.db.comment.findMany({
      include: {
        user: { include: { role: true } },
        post: true,
      },
      orderBy: { id: "desc" },
    });
  }

  async createComment(body) {
    const { user_id, post_id, content } = body;

    const user = await this.db.user.findUnique({
      where: { id: Number(user_id) },
    });
    if (!user) throw this.error.notFound("User tidak ditemukan");

    const post = await this.db.post.findUnique({
      where: { id: Number(post_id) },
    });
    if (!post) throw this.error.notFound("Post tidak ditemukan");

    const comment = await this.db.comment.create({
      data: {
        user_id: Number(user_id),
        post_id: Number(post_id),
        content,
      },
    });

    return comment;
  }

  async getCommentById(id) {
    const comment = await this.db.comment.findUnique({
      where: { id: Number(id) },
      include: {
        user: { include: { role: true } },
        post: true,
      },
    });

    if (!comment) throw this.error.notFound("Data Comment tidak ditemukan");
    return comment;
  }

  async deleteComment(id) {
    const commentId = Number(id);
    const comment = await this.db.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) throw this.error.notFound("Data Comment tidak ditemukan");

    await this.db.comment.delete({
      where: { id: commentId },
    });

    return null;
  }
}

export default new PostService();
