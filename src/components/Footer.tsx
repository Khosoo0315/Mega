import { Clock, MapPin, AtSign, Phone, Mail, MessageCircle } from 'lucide-react';
import mgaLogo from '@/assets/mga-logo.jpg';

const Footer = () => (
  <footer className="border-t border-border bg-background mt-16">
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="md:col-span-1">
          <div className="flex items-center gap-3 mb-4">
            <img src={mgaLogo} alt="MGA" className="h-12 w-12 rounded-lg object-cover" />
            <div>
              <h3 className="font-display font-bold text-xl text-gradient">MEGA GAMING ARENA</h3>
              <p className="text-sm text-muted-foreground tracking-[0.3em]">GAME . GATHER . GROW</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground max-w-sm">
            The ultimate Counter-Strike 2 community platform. Join thousands of players in competitive matches, casual games, and more.
          </p>
        </div>

        {/* Location & Hours */}
        <div>
          <h4 className="font-display font-semibold text-sm uppercase tracking-wider mb-4 text-foreground">Байршил</h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <Clock className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span>24/7 Нээлттэй</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span>АСА Цирк-н чанх баруун талд, Time Classic Tower, 2-р давхарт, Ulaanbaatar, Mongolia</span>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="font-display font-semibold text-sm uppercase tracking-wider mb-4 text-foreground">Холбоо барих</h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <AtSign className="h-4 w-4 text-primary shrink-0" />
              <span>megagaming.ub</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary shrink-0" />
              <a href="tel:98182222" className="hover:text-primary transition-colors">9818 2222</a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary shrink-0" />
              <a href="mailto:megagaming.mg1@gmail.com" className="hover:text-primary transition-colors">megagaming.mg1@gmail.com</a>
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-primary shrink-0" />
              <a href="https://www.facebook.com/megagamingarena" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">Mega Gaming Arena</a>
            </li>
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-display font-semibold text-sm uppercase tracking-wider mb-4 text-foreground">Холбоосууд</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><a href="/servers" className="hover:text-primary transition-colors">Серверүүд</a></li>
            <li><a href="/rent" className="hover:text-primary transition-colors">Сервер түрээслэх</a></li>
            <li><a href="/vip" className="hover:text-primary transition-colors">VIP</a></li>
            <li><a href="/bans" className="hover:text-primary transition-colors">Баннууд</a></li>
            <li><a href="/skins" className="hover:text-primary transition-colors">Скинүүд</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border mt-8 pt-8 text-center text-xs text-muted-foreground">
        © 2026 Mega Gaming Arena. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
