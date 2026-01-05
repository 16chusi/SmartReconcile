package models

import (
	"time"
)

// User 用户模型
type User struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Username  string    `gorm:"uniqueIndex;not null" json:"username"` // 用户名
	Password  string    `gorm:"not null" json:"-"`                    // 密码（加密存储）
	Name      string    `json:"name"`                                 // 显示名称
	Role      string    `gorm:"default:admin" json:"role"`            // 角色: admin/user
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}
