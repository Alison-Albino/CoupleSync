import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, registerSchema, type LoginData, type RegisterData } from "@shared/schema";
import { Heart, Calendar, MessageCircle, List } from "lucide-react";

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [isLogin, setIsLogin] = useState(true);

  const loginForm = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      groupName: "",
      profileName: "",
      avatar: "💕",
    },
  });

  // Redirect if already logged in
  if (user) {
    return <Redirect to="/" />;
  }

  const onLoginSubmit = (data: LoginData) => {
    loginMutation.mutate(data);
  };

  const onRegisterSubmit = (data: RegisterData) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 flex items-center justify-center p-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-6xl">
        {/* Hero Section */}
        <div className="flex flex-col justify-center p-8 space-y-8">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl lg:text-6xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent mb-4">
              Couple Calendar
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Compartilhe momentos especiais com quem você ama
            </p>
            
            <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto lg:mx-0">
              <div className="auth-feature-card p-4 rounded-xl bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 shadow-neumorphism">
                <Calendar className="h-8 w-8 text-pink-500 mb-2" />
                <h3 className="font-semibold text-gray-800 dark:text-gray-200">Calendário</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Compartilhem eventos especiais</p>
              </div>
              
              <div className="auth-feature-card p-4 rounded-xl bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 shadow-neumorphism">
                <List className="h-8 w-8 text-purple-500 mb-2" />
                <h3 className="font-semibold text-gray-800 dark:text-gray-200">Listas</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Organizem planos juntos</p>
              </div>
              
              <div className="auth-feature-card p-4 rounded-xl bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 shadow-neumorphism">
                <MessageCircle className="h-8 w-8 text-indigo-500 mb-2" />
                <h3 className="font-semibold text-gray-800 dark:text-gray-200">Chat</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Conversem em privado</p>
              </div>
              
              <div className="auth-feature-card p-4 rounded-xl bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/20 shadow-neumorphism">
                <Heart className="h-8 w-8 text-red-500 mb-2" />
                <h3 className="font-semibold text-gray-800 dark:text-gray-200">Momentos</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Guardem memórias especiais</p>
              </div>
            </div>
          </div>
        </div>

        {/* Auth Form Section */}
        <div className="flex items-center justify-center">
          <Card className="w-full max-w-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 shadow-neumorphism-large">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                {isLogin ? "Entrar" : "Criar Conta"}
              </CardTitle>
              <CardDescription>
                {isLogin 
                  ? "Entre na sua conta para acessar o calendário do casal"
                  : "Crie uma nova conta para começar a compartilhar momentos especiais"
                }
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {isLogin ? (
                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="seu@email.com"
                      {...loginForm.register("email")}
                      data-testid="input-login-email"
                      className="auth-input"
                    />
                    {loginForm.formState.errors.email && (
                      <p className="text-sm text-red-500">{loginForm.formState.errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password">Senha</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      {...loginForm.register("password")}
                      data-testid="input-login-password"
                      className="auth-input"
                    />
                    {loginForm.formState.errors.password && (
                      <p className="text-sm text-red-500">{loginForm.formState.errors.password.message}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full auth-button"
                    disabled={loginMutation.isPending}
                    data-testid="button-login"
                  >
                    {loginMutation.isPending ? "Entrando..." : "Entrar"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-email">Email</Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="seu@email.com"
                      {...registerForm.register("email")}
                      data-testid="input-register-email"
                      className="auth-input"
                    />
                    {registerForm.formState.errors.email && (
                      <p className="text-sm text-red-500">{registerForm.formState.errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-password">Senha</Label>
                    <Input
                      id="register-password"
                      type="password"
                      placeholder="••••••••"
                      {...registerForm.register("password")}
                      data-testid="input-register-password"
                      className="auth-input"
                    />
                    {registerForm.formState.errors.password && (
                      <p className="text-sm text-red-500">{registerForm.formState.errors.password.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="group-name">Nome do Casal/Família</Label>
                    <Input
                      id="group-name"
                      type="text"
                      placeholder="Ex: João & Maria"
                      {...registerForm.register("groupName")}
                      data-testid="input-group-name"
                      className="auth-input"
                    />
                    {registerForm.formState.errors.groupName && (
                      <p className="text-sm text-red-500">{registerForm.formState.errors.groupName.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="profile-name">Seu Nome</Label>
                    <Input
                      id="profile-name"
                      type="text"
                      placeholder="Ex: João"
                      {...registerForm.register("profileName")}
                      data-testid="input-profile-name"
                      className="auth-input"
                    />
                    {registerForm.formState.errors.profileName && (
                      <p className="text-sm text-red-500">{registerForm.formState.errors.profileName.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="avatar">Avatar (emoji)</Label>
                    <Input
                      id="avatar"
                      type="text"
                      placeholder="💕"
                      {...registerForm.register("avatar")}
                      data-testid="input-avatar"
                      className="auth-input"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full auth-button"
                    disabled={registerMutation.isPending}
                    data-testid="button-register"
                  >
                    {registerMutation.isPending ? "Criando conta..." : "Criar Conta"}
                  </Button>
                </form>
              )}
            </CardContent>

            <CardFooter className="flex justify-center">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-purple-600 dark:text-purple-400 hover:underline"
                data-testid="link-toggle-auth"
              >
                {isLogin 
                  ? "Não tem uma conta? Criar conta"
                  : "Já tem uma conta? Entrar"
                }
              </button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}