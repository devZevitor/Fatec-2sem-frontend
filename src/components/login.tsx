import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetOrderUser } from "@/http/get/useGetOrderUser";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useLoginAdmin } from "@/http/post/useLoginAdmin";

const formSchema = z.object({
  CPF: z.string().min(11, "CPF deve ter no mínimo 11 caracteres"),
  Senha: z.string().optional(),
});

export const FormOrder = () => {
  const { mutateAsync: postLogin } = useLoginAdmin();
  const [CPFValue, setCPFValue] = useState<string | undefined>();
  const [isAdminForm, setIsAdminForm] = useState(false);

  const { data: dataUserOrders, error: dataUserError } = useGetOrderUser(CPFValue);
  const navigate = useNavigate();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      CPF: "",
      Senha: "",
    },
  });

  useEffect(() => {
    if (!dataUserOrders) return;

    if ("adminCPF" in dataUserOrders && dataUserOrders.adminCPF) {
      setIsAdminForm(true);
      return;
    }

    if (!("adminCPF" in dataUserOrders)) {
      navigate("/user/order");
    }
  }, [dataUserOrders, navigate]);

  useEffect(() => {
    if (dataUserError) {
      const err = dataUserError as { status?: number; message?: string };

      if (err.status === 404) {
        form.setError("CPF", {
          type: "manual",
          message: "CPF inválido!",
        });
        setCPFValue(undefined);
        return;
      }
    }
  }, [dataUserError, form]);

  const handleForm = async (values: z.infer<typeof formSchema>) => {
    try {
      if (!CPFValue) {
        setCPFValue(values.CPF);
        return;
      }
      

      if (isAdminForm) {
        const senha = values.Senha?.trim() ?? "";

        if (senha.length < 6) {
          form.setError("Senha", {
            type: "manual",
            message: "Senha deve ter no mínimo 6 caracteres",
          });
          return;
        }

        await postLogin({
          CPF: values.CPF,
          Senha: senha,
        });
      }
    } catch (error) {
      const loginError = error as { status?: number; message?: string };

      if (loginError.status === 401) {
        form.setError("Senha", {
          type: "manual",
          message: "Senha inválida!",
        });
      }

      if (loginError.status === 404) {
        form.setError("CPF", {
          type: "manual",
          message: "CPF inválido!",
        });
      }

      console.error("LoginError:", loginError);
    }
  };

  return (
    <div className="flex gap-4 m-6 w-full">
      <Form {...form}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            form.handleSubmit(handleForm)(event);
          }}
          className="flex flex-col  sm:items-end sm:gap-2 gap-4 relative w-full"
        >
            <FormField
              control={form.control}
              name="CPF"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel className="text-black font-semibold">CPF:</FormLabel>
                  <FormControl>
                    <Input
                      className="
                      border border-[#7B9EC7] text-gray-700 placeholder-[#7B9EC7] w-full"
                      placeholder="12345678910"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="mt-1 !text-red-500 text-sm" />
              </FormItem>
              )}
            />


          {isAdminForm && (
            <FormField
              control={form.control}
              name="Senha"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel className="text-black font-semibold">Senha do Admin</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      className="border border-[#7B9EC7] text-gray-700 w-full"
                      placeholder="Senha"
                      {...field}
                    />
                  </FormControl>
                 <FormMessage className="mt-1 text-red-500 text-sm" />
 </FormItem>
              )}
            />
          )}

          <Button
            type="submit"
            className="bg-[#7B9EC7] text-white border border-[#7B9EC7] rounded-lg px-4 py-2 hover:bg-gray-400 cursor-pointer hover:font-bold hover:text-black transition-colors w-full "
          >
            Entrar
          </Button>
        </form>
      </Form>
    </div>
  );
};
