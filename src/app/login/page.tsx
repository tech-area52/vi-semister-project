import { LoginForm } from '@/components/auth/login-form';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LoginPage() {
  const heroTruck = PlaceHolderImages.find(img => img.id === 'hero-truck');

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:block relative overflow-hidden">
        <Image
          src={heroTruck?.imageUrl || ''}
          alt="FleetFlow Truck"
          fill
          className="object-cover opacity-60 grayscale hover:grayscale-0 transition-all duration-700"
          data-ai-hint="truck highway"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        <div className="absolute bottom-12 left-12 max-w-md">
          <h1 className="text-5xl font-bold font-headline mb-4 tracking-tight text-white">
            FleetFlow <span className="text-primary">Manager</span>
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Advanced real-time logistics and fleet monitoring for the modern transport industry.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center lg:hidden">
             <h1 className="text-3xl font-bold font-headline mb-2 text-primary">FleetFlow</h1>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}