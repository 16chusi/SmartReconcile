package handlers

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
)

// AuthHandler 认证处理器
type AuthHandler struct {
	authService *services.AuthService
}

// NewAuthHandler 创建认证处理器
func NewAuthHandler(authService *services.AuthService) *AuthHandler {
	return &AuthHandler{
		authService: authService,
	}
}

// Login 用户登录
func (h *AuthHandler) Login(username, password string) (*models.User, error) {
	return h.authService.Login(username, password)
}

// GetCurrentUser 获取当前用户
func (h *AuthHandler) GetCurrentUser() (*models.User, error) {
	return h.authService.GetCurrentUser()
}

// Logout 登出
func (h *AuthHandler) Logout() error {
	return h.authService.Logout()
}

// ChangePassword 修改密码
func (h *AuthHandler) ChangePassword(username, oldPass, newPass string) error {
	return h.authService.ChangePassword(username, oldPass, newPass)
}
