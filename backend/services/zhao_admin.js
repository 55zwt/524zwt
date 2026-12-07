/*
 * 姓名：赵婉彤 | 学号：24001010524 | 时间：2026-12-07 | 大模型：GLM-5.3-Flash
 * 说明：后台通用 CRUD 服务（内容 / 分类 / 用户 / 评论 4 个实体，含搜索与分页）
 */
const zhao_db = require('../models/zhao_db');
const { zhao_hashPassword } = require('../middleware/zhao_auth');

// 实体配置表：字段白名单 + 搜索字段 + 列表排序
const zhao_tables = {
  content: {
    table: 'zhao_content',
    fields: ['zhao_category_id', 'zhao_title', 'zhao_summary', 'zhao_detail', 'zhao_image', 'zhao_author', 'zhao_views', 'zhao_likes', 'zhao_is_recommend', 'zhao_status'],
    search: ['zhao_title', 'zhao_summary', 'zhao_author'],
    order: 'id DESC',
    afterAdd(row) {
      if (!row.zhao_created_at) row.zhao_created_at = new Date();
      return row;
    }
  },
  category: {
    table: 'zhao_category',
    fields: ['zhao_name', 'zhao_code', 'zhao_desc', 'zhao_sort', 'zhao_status'],
    search: ['zhao_name', 'zhao_code', 'zhao_desc'],
    order: 'zhao_sort ASC, id ASC',
    afterAdd(row) {
      row.zhao_created_at = new Date();
      return row;
    }
  },
  user: {
    table: 'zhao_user',
    fields: ['zhao_username', 'zhao_nickname', 'zhao_email', 'zhao_role', 'zhao_status'],
    search: ['zhao_username', 'zhao_nickname', 'zhao_email'],
    order: 'id DESC',
    afterAdd(row) {
      if (row.zhao_password) row.zhao_password = zhao_hashPassword(row.zhao_password); // 后台新增用户密码加密
      else row.zhao_password = zhao_hashPassword('123456'); // 默认密码 123456
      row.zhao_created_at = new Date();
      return row;
    }
  },
  comment: {
    table: 'zhao_comment',
    fields: ['zhao_content_id', 'zhao_user_id', 'zhao_username', 'zhao_content', 'zhao_rating', 'zhao_status'],
    search: ['zhao_username', 'zhao_content'],
    order: 'id DESC',
    afterAdd(row) {
      row.zhao_created_at = new Date();
      return row;
    }
  }
};

// 通用分页列表（含关键词搜索，query 键名：page / size / kw）
async function zhao_adminList(zhao_entity, { page = 1, size = 8, kw = '' }) {
  const zhao_cfg = zhao_tables[zhao_entity];
  if (!zhao_cfg) return null;
  const zhao_offset = (Number(page) - 1) * Number(size);
  const zhao_where = ['1=1'];
  const zhao_params = [];
  if (kw) {
    const zhao_ors = zhao_cfg.search.map(zhao_f => `${zhao_f} LIKE ?`);
    zhao_where.push(`(${zhao_ors.join(' OR ')})`);
    zhao_params.push(...zhao_cfg.search.map(() => `%${kw}%`));
  }
  const zhao_whereSql = zhao_where.join(' AND ');
  const [zhao_countRows] = await zhao_db.query(
    `SELECT COUNT(*) AS zhao_total FROM ${zhao_cfg.table} WHERE ${zhao_whereSql}`, zhao_params
  );
  const [zhao_rows] = await zhao_db.query(
    `SELECT * FROM ${zhao_cfg.table} WHERE ${zhao_whereSql} ORDER BY ${zhao_cfg.order} LIMIT ? OFFSET ?`,
    [...zhao_params, Number(size), zhao_offset]
  );
  return { zhao_total: zhao_countRows[0].zhao_total, zhao_list: zhao_rows };
}

// 通用新增
async function zhao_adminAdd(zhao_entity, zhao_data) {
  const zhao_cfg = zhao_tables[zhao_entity];
  if (!zhao_cfg) return { zhao_ok: false, zhao_msg: '未知实体' };
  const zhao_row = {};
  zhao_cfg.fields.forEach(zhao_f => {
    if (zhao_data[zhao_f] !== undefined) zhao_row[zhao_f] = zhao_data[zhao_f];
  });
  if (zhao_cfg.afterAdd) zhao_cfg.afterAdd(zhao_row);
  const zhao_keys = Object.keys(zhao_row);
  if (!zhao_keys.length) return { zhao_ok: false, zhao_msg: '无可写入字段' };
  const zhao_sql = `INSERT INTO ${zhao_cfg.table} (${zhao_keys.join(',')}) VALUES (${zhao_keys.map(() => '?').join(',')})`;
  try {
    const [zhao_ret] = await zhao_db.query(zhao_sql, zhao_keys.map(zhao_k => zhao_row[zhao_k]));
    return { zhao_ok: true, zhao_id: zhao_ret.insertId };
  } catch (zhao_e) {
    return { zhao_ok: false, zhao_msg: zhao_e.message };
  }
}

// 通用修改
async function zhao_adminUpdate(zhao_entity, zhao_id, zhao_data) {
  const zhao_cfg = zhao_tables[zhao_entity];
  if (!zhao_cfg) return { zhao_ok: false, zhao_msg: '未知实体' };
  const zhao_row = {};
  zhao_cfg.fields.forEach(zhao_f => {
    if (zhao_data[zhao_f] !== undefined) zhao_row[zhao_f] = zhao_data[zhao_f];
  });
  if (zhao_entity === 'user' && zhao_data.zhao_password) {
    zhao_row.zhao_password = zhao_hashPassword(zhao_data.zhao_password); // 改密码同样加密
  }
  const zhao_keys = Object.keys(zhao_row);
  if (!zhao_keys.length) return { zhao_ok: false, zhao_msg: '无可更新字段' };
  const zhao_sql = `UPDATE ${zhao_cfg.table} SET ${zhao_keys.map(k => `${k} = ?`).join(',')} WHERE id = ?`;
  try {
    await zhao_db.query(zhao_sql, [...zhao_keys.map(k => zhao_row[k]), Number(zhao_id)]);
    return { zhao_ok: true };
  } catch (zhao_e) {
    return { zhao_ok: false, zhao_msg: zhao_e.message };
  }
}

// 通用删除
async function zhao_adminDelete(zhao_entity, zhao_id) {
  const zhao_cfg = zhao_tables[zhao_entity];
  if (!zhao_cfg) return { zhao_ok: false, zhao_msg: '未知实体' };
  try {
    const [zhao_ret] = await zhao_db.query(`DELETE FROM ${zhao_cfg.table} WHERE id = ?`, [Number(zhao_id)]);
    return { zhao_ok: true, zhao_removed: zhao_ret.affectedRows };
  } catch (zhao_e) {
    return { zhao_ok: false, zhao_msg: zhao_e.message };
  }
}

module.exports = { zhao_adminList, zhao_adminAdd, zhao_adminUpdate, zhao_adminDelete, zhao_tables };
