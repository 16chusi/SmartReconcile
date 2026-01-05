package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
	"fmt"
)

type AuthService struct {
	db *storage.DatabaseManager
}

func NewAuthService(db *storage.DatabaseManager) *AuthService {
	return &AuthService{db: db}
}

// Login 用户登录
func (s *AuthService) Login(username, password string) (*models.User, error) {
	var user models.User
	err := s.db.DB.Where("username = ?", username).First(&user).Error
	if err != nil {
		return nil, fmt.Errorf("用户不存在或密码错误")
	}

	// 验证密码
	if !storage.VerifyPassword(password, user.Password) {
		return nil, fmt.Errorf("用户不存在或密码错误")
	}

	// 不返回密码
	user.Password = ""
	return &user, nil
}

// GetCurrentUser 获取当前用户（示例）
func (s *AuthService) GetCurrentUser() (*models.User, error) {
	// 实际应该从会话或 token 获取
	var user models.User
	err := s.db.DB.Where("username = ?", "admin").First(&user).Error
	if err != nil {
		return nil, err
	}
	user.Password = ""
	return &user, nil
}

// Logout 登出（预留）
func (s *AuthService) Logout() error {
	// 实际应该清除会话
	return nil
}

// ChangePassword 修改密码
func (s *AuthService) ChangePassword(username, oldPass, newPass string) error {
	var user models.User
	err := s.db.DB.Where("username = ?", username).First(&user).Error
	if err != nil {
		return fmt.Errorf("用户不存在")
	}

	// 验证旧密码
	if !storage.VerifyPassword(oldPass, user.Password) {
		return fmt.Errorf("旧密码错误")
	}

	// 更新密码
	user.Password = storage.HashPassword(newPass)
	return s.db.DB.Save(&user).Error
}
